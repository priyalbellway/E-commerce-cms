<?php

namespace App\Http\Controllers\Api;



use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Refund;
use App\Services\RazorpayService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Throwable;

class RefundController extends Controller
{
    /**
     * Initiate or retry a refund for an approved cancellation.
     */
    public function initiateRefund(
        Request $request,
        int $id,
        RazorpayService $razorpayService
    ) {
        $validated = $request->validate([
            'amount' => ['nullable', 'numeric', 'gt:0'],
            'reason' => ['nullable', 'string', 'max:1000'],
        ]);

        /*
         * First reserve the refund in the database.
         * The actual Razorpay API call happens outside this transaction.
         */
        [$order, $payment, $refund, $amountInPaise] = DB::transaction(
            function () use ($id, $validated) {

                $order = Order::whereKey($id)
                    ->lockForUpdate()
                    ->firstOrFail();

                if (
                    $order->order_status !== 'cancelled' ||
                    $order->cancellation_status !== 'approved'
                ) {
                    throw ValidationException::withMessages([
                        'order' => [
                            'Only orders with approved cancellations can be refunded.',
                        ],
                    ]);
                }

                if ($order->payment_status !== 'paid') {
                    throw ValidationException::withMessages([
                        'payment' => [
                            'Only paid orders can be refunded.',
                        ],
                    ]);
                }

                if (
                    $order->stock_deducted &&
                    !$order->stock_restored
                ) {
                    throw ValidationException::withMessages([
                        'stock' => [
                            'Stock restoration is incomplete. Refund cannot proceed.',
                        ],
                    ]);
                }

                // Find exactly one successful payment.
                $payments = $order->payments()
                    ->where('payment_status', 'paid')
                    ->lockForUpdate()
                    ->get();

                if ($payments->count() !== 1) {
                    throw ValidationException::withMessages([
                        'payment' => [
                            'Exactly one paid payment record is required for refund processing.',
                        ],
                    ]);
                }

                $payment = $payments->first();

                if (empty($payment->gateway_payment_id)) {
                    throw ValidationException::withMessages([
                        'payment' => [
                            'Razorpay payment ID is missing.',
                        ],
                    ]);
                }

                // Do not allow a second request while another refund is pending.
                $pendingRefund = $payment->refunds()
                    ->where('status', 'pending')
                    ->lockForUpdate()
                    ->first();

                if ($pendingRefund) {
                    $amountInPaise = (int) round(
                        (float) $pendingRefund->amount * 100
                    );

                    if (
                        isset($validated['amount']) &&
                        (int) round((float) $validated['amount'] * 100)
                            !== $amountInPaise
                    ) {
                        throw ValidationException::withMessages([
                            'amount' => [
                                'A refund is already pending for a different amount.',
                            ],
                        ]);
                    }

                    // Reuse the existing refund and idempotency key.
                    $refund = $pendingRefund;

                } else {

                    // Calculate already processed refunds in paise.
                    $processedRefunds = $payment->refunds()
                        ->where('status', 'processed')
                        ->get();

                    $alreadyRefunded = $processedRefunds->sum(
                        fn ($item) => (int) round(
                            (float) $item->amount * 100
                        )
                    );

                    $paymentAmount = (int) round(
                        (float) $payment->amount * 100
                    );

                    $remainingAmount = $paymentAmount - $alreadyRefunded;

                    if ($remainingAmount <= 0) {
                        throw ValidationException::withMessages([
                            'amount' => [
                                'This payment has already been fully refunded.',
                            ],
                        ]);
                    }

                    $amountInPaise = isset($validated['amount'])
                        ? (int) round((float) $validated['amount'] * 100)
                        : $remainingAmount;

                    if ($amountInPaise > $remainingAmount) {
                        throw ValidationException::withMessages([
                            'amount' => [
                                'Refund amount exceeds the remaining refundable amount.',
                            ],
                        ]);
                    }

                    $refund = $payment->refunds()->create([
                        'amount' => $amountInPaise / 100,
                        'currency' => $payment->currency,
                        'status' => 'pending',
                        'reason' => $validated['reason'] ?? 'Order cancellation',
                        'initiated_by' => Auth::id(),
                        'idempotency_key' => 'refund_' . Str::uuid(),
                    ]);
                }

                return [
                    $order,
                    $payment,
                    $refund,
                    $amountInPaise,
                ];
            }
        );

        /*
         * Call Razorpay outside the database transaction.
         * If the network fails, keep the refund pending and reuse
         * the same idempotency key on the next attempt.
         */
        
try {
    // If Razorpay refund ID is already saved, fetch that exact refund.
    if (!empty($refund->gateway_refund_id)) {
        $gatewayResponse = $razorpayService->fetchRefund(
            $payment->gateway_payment_id,
            $refund->gateway_refund_id
        );
    } else {
        // Check whether Razorpay already created this refund.
        $existingGatewayRefund = $razorpayService->findRefundByReference(
            $payment->gateway_payment_id,
            $refund->idempotency_key
        );

        if ($existingGatewayRefund !== null) {
            $gatewayResponse = $existingGatewayRefund;
        } else {
            // No matching refund found. Create using the same idempotency key.
            $gatewayResponse = $razorpayService->createRefund(
                $payment->gateway_payment_id,
                $amountInPaise,
                $refund->idempotency_key,
                [
                    'order_number' => $order->order_number,
                    'reason' => $refund->reason ?? 'Order cancellation',
                    'refund_reference' => $refund->idempotency_key,
                ]
            );
        }
    }
} catch (Throwable $e) {
    $refund->update([
        'failure_reason' => substr($e->getMessage(), 0, 2000),
    ]);

    report($e);

    return response()->json([
        'status' => false,
        'message' => 'Refund status could not be confirmed. The refund remains pending. Retry using the same request amount.',
        'data' => [
            'refund_id' => $refund->id,
            'order_id' => $order->id,
            'amount' => $refund->amount,
            'status' => $refund->status,
        ],
    ], 502);
}


        $gatewayStatus = $gatewayResponse['status'] ?? 'pending';

        $refundStatus = match ($gatewayStatus) {
            'processed' => 'processed',
            'failed' => 'failed',
            default => 'pending',
        };

        $refund->update([
            'gateway_refund_id' => $gatewayResponse['id'] ?? null,
            'status' => $refundStatus,
            'gateway_response' => $gatewayResponse,
            'failure_reason' => $refundStatus === 'failed'
                ? ($gatewayResponse['error']['description'] ?? 'Refund failed at payment gateway.')
                : null,
            'processed_at' => $refundStatus === 'processed' ? now() : null,
            'failed_at' => $refundStatus === 'failed' ? now() : null,
        ]);

        return response()->json([
            'status' => true,
            'message' => match ($refundStatus) {
                'processed' => 'Refund processed successfully.',
                'failed' => 'Razorpay reported that the refund failed.',
                default => 'Refund request submitted and is pending.',
            },
            'data' => [
                'refund_id' => $refund->id,
                'gateway_refund_id' => $refund->gateway_refund_id,
                'order_id' => $order->id,
                'payment_id' => $payment->id,
                'amount' => $refund->amount,
                'currency' => $refund->currency,
                'status' => $refund->status,
            ],
        ], $refundStatus === 'failed' ? 422 : 200);
    }
}
