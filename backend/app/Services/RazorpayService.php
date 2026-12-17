<?php

namespace App\Services;



use Razorpay\Api\Api;
use Razorpay\Api\Request;

class RazorpayService
{
    protected Api $razorpay;

    public function __construct()
    {
        $key = config('services.razorpay.key');
        $secret = config('services.razorpay.secret');

        if (empty($key) || empty($secret)) {
            throw new \RuntimeException(
                'Razorpay credentials are not configured.'
            );
        }

        $this->razorpay = new Api($key, $secret);
    }

    /**
     * Create a Razorpay order.
     */
    public function createOrder(array $data): array
    {
        $razorpayOrder = $this->razorpay->order->create([
            'receipt' => $data['receipt'],
            'amount' => $data['amount'],
            'currency' => $data['currency'] ?? 'INR',
        ]);

        return $razorpayOrder->toArray();
    }

    /**
     * Verify Razorpay payment signature.
     */
    public function verifyPaymentSignature(
        string $razorpayOrderId,
        string $razorpayPaymentId,
        string $razorpaySignature
    ): bool {
        try {
            $this->razorpay->utility->verifyPaymentSignature([
                'razorpay_order_id' => $razorpayOrderId,
                'razorpay_payment_id' => $razorpayPaymentId,
                'razorpay_signature' => $razorpaySignature,
            ]);

            return true;

        } catch (\Razorpay\Api\Errors\SignatureVerificationError $e) {
            return false;
        }
    }

    /**
     * Fetch actual payment details from Razorpay.
     */
    public function fetchPayment(string $razorpayPaymentId): array
    {
        $payment = $this->razorpay->payment->fetch(
            $razorpayPaymentId
        );

        return $payment->toArray();
    }

     
/**
 * Fetch an existing refund using its Razorpay refund ID.
 */
public function fetchRefund(
    string $razorpayPaymentId,
    string $razorpayRefundId
): array {
    $payment = $this->razorpay->payment->fetch(
        $razorpayPaymentId
    );

    $refund = $payment->fetchRefund($razorpayRefundId);

    return $refund->toArray();
}

/**
 * Fetch all refunds associated with a Razorpay payment.
 */
public function fetchPaymentRefunds(
    string $razorpayPaymentId
): array {
    $payment = $this->razorpay->payment->fetch(
        $razorpayPaymentId
    );

    $refunds = $payment->fetchMultipleRefund();

    return $refunds->toArray();
}



/**
 * Find an existing Razorpay refund using our unique refund reference.
 */
public function findRefundByReference(
    string $razorpayPaymentId,
    string $refundReference
): ?array {
    $refundCollection = $this->fetchPaymentRefunds(
        $razorpayPaymentId
    );

    foreach ($refundCollection['items'] ?? [] as $refund) {
        $existingReference = $refund['notes']['refund_reference'] ?? null;

        if (
            $existingReference !== null &&
            hash_equals($refundReference, (string) $existingReference)
        ) {
            return $refund;
        }
    }

    return null;
}



    /**
     * Create an idempotent normal refund.
     *
     * Amount must be provided in paise.
     */
    public function createRefund(
        string $razorpayPaymentId,
        int $amountInPaise,
        string $idempotencyKey,
        array $notes = []
    ): array {
        if ($amountInPaise <= 0) {
            throw new \InvalidArgumentException(
                'Refund amount must be greater than zero.'
            );
        }

        if (
            strlen($idempotencyKey) < 10 ||
            !preg_match('/^[a-zA-Z0-9_-]+$/', $idempotencyKey)
        ) {
            throw new \InvalidArgumentException(
                'Invalid refund idempotency key.'
            );
        }

        // Fetch payment details from Razorpay.
        $payment = $this->razorpay->payment->fetch(
            $razorpayPaymentId
        );

        $paymentData = $payment->toArray();

        // Check remaining refundable amount first.
        $gatewayRemainingAmount =
            (int) ($paymentData['amount'] ?? 0) -
            (int) ($paymentData['amount_refunded'] ?? 0);

        if ($amountInPaise > $gatewayRemainingAmount) {
            throw new \RuntimeException(
                'Refund amount exceeds the remaining gateway refundable amount.'
            );
        }

        if (($paymentData['status'] ?? null) !== 'captured') {
            throw new \RuntimeException(
                'Only captured payments can be refunded.'
            );
        }

        // Attach the refund-specific idempotency header.
        $this->razorpay->setHeader(
            'X-Refund-Idempotency',
            $idempotencyKey
        );

        try {
            $refund = $payment->refund([
                'amount' => $amountInPaise,
                'speed' => 'normal',
                'notes' => $notes,
            ]);

            return $refund->toArray();

        } finally {
            // Prevent the header from affecting subsequent API requests.
            Request::removeHeader('X-Refund-Idempotency');
        }
    }
}

