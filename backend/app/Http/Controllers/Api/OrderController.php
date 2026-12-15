<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\OrderStatusHistory;
use App\Models\Coupon;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Services\RazorpayService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Throwable;

class OrderController extends Controller
{
    /**
     * Create a new order for the authenticated customer
     * and initialize Razorpay payment.
     */
    public function placeOrder(
        Request $request,
        RazorpayService $razorpayService
    ) {
        $validated = $request->validate([
            'address_id' => [
                'required',
                'integer',
                'exists:customer_addresses,id',
            ],

            'coupon_id' => [
                'nullable',
                'integer',
                'exists:coupons,id',
            ],
        ]);

        $user = $request->user();

        // Step 1: Create NOVA order inside database transaction.
        $order = DB::transaction(function () use ($validated, $user) {

            // Verify customer address.
            $address = $user->addresses()
                ->where('id', $validated['address_id'])
                ->first();

            if (!$address) {
                throw ValidationException::withMessages([
                    'address_id' => [
                        'The selected delivery address is invalid.',
                    ],
                ]);
            }

            // Lock cart rows while creating the order.
            $cartItems = $user->cartItems()
                ->lockForUpdate()
                ->get();

            if ($cartItems->isEmpty()) {
                throw ValidationException::withMessages([
                    'cart' => ['Your cart is empty.'],
                ]);
            }

            $subtotalPaise = 0;
            $orderItemsData = [];

            // Revalidate products and calculate prices from database.
            foreach ($cartItems as $cartItem) {

                $product = Product::whereKey($cartItem->product_id)
                    ->lockForUpdate()
                    ->first();

                if (!$product || !$product->status) {
                    throw ValidationException::withMessages([
                        'cart' => [
                            'A product in your cart is unavailable.',
                        ],
                    ]);
                }

                $variant = null;

                if ($cartItem->product_variant_id !== null) {

                    $variant = ProductVariant::whereKey(
                        $cartItem->product_variant_id
                    )
                        ->lockForUpdate()
                        ->first();

                    if (
                        !$variant ||
                        $variant->product_id != $product->id ||
                        !$variant->status
                    ) {
                        throw ValidationException::withMessages([
                            'cart' => [
                                'A selected product variant is unavailable.',
                            ],
                        ]);
                    }

                    if ($variant->stock < $cartItem->quantity) {
                        throw ValidationException::withMessages([
                            'cart' => [
                                $product->name .
                                ' does not have enough variant stock.',
                            ],
                        ]);
                    }

                    $unitPrice = (float) $variant->price;

                    $variantDetails = [
                        'color' => $variant->color,
                        'design' => $variant->design,
                    ];

                    $sku = $variant->sku;

                } else {

                    if ($product->stock < $cartItem->quantity) {
                        throw ValidationException::withMessages([
                            'cart' => [
                                $product->name .
                                ' does not have enough stock.',
                            ],
                        ]);
                    }

                    $unitPrice = (float) $product->price;

                    $variantDetails = [
                        'color' => $product->color,
                        'design' => $product->design,
                    ];

                    $sku = null;
                }

                $unitPricePaise = (int) round($unitPrice * 100);

                $lineTotalPaise = $unitPricePaise *
                    (int) $cartItem->quantity;

                $subtotalPaise += $lineTotalPaise;

                $orderItemsData[] = [
                    'product_id' => $product->id,
                    'product_variant_id' => $variant?->id,
                    'product_name' => $product->name,
                    'variant_details' => $variantDetails,
                    'sku' => $sku,
                    'quantity' => $cartItem->quantity,

                    'unit_price' => number_format(
                        $unitPricePaise / 100,
                        2,
                        '.',
                        ''
                    ),

                    'total_price' => number_format(
                        $lineTotalPaise / 100,
                        2,
                        '.',
                        ''
                    ),
                ];
            }

            // Shipping and tax are currently zero.
            $shippingPaise = 0;
            $taxPaise = 0;
            $discountPaise = 0;

            $coupon = null;

            // Revalidate coupon during order creation.
            if (!empty($validated['coupon_id'])) {

                $coupon = Coupon::whereKey($validated['coupon_id'])
                    ->lockForUpdate()
                    ->first();

                if (!$coupon || !$coupon->is_active) {
                    throw ValidationException::withMessages([
                        'coupon_id' => [
                            'This coupon is invalid or inactive.',
                        ],
                    ]);
                }

                if (
                    $coupon->start_date &&
                    now()->lt($coupon->start_date)
                ) {
                    throw ValidationException::withMessages([
                        'coupon_id' => [
                            'This coupon is not available yet.',
                        ],
                    ]);
                }

                if (
                    $coupon->expiry_date &&
                    now()->gt($coupon->expiry_date)
                ) {
                    throw ValidationException::withMessages([
                        'coupon_id' => [
                            'This coupon has expired.',
                        ],
                    ]);
                }

                $minimumPaise = (int) round(
                    (float) $coupon->minimum_order_amount * 100
                );

                if ($subtotalPaise < $minimumPaise) {
                    throw ValidationException::withMessages([
                        'coupon_id' => [
                            'Minimum order amount for this coupon is ₹' .
                            number_format(
                                (float) $coupon->minimum_order_amount,
                                2
                            ),
                        ],
                    ]);
                }

                $usageCount = $coupon->usages()
                    ->where('user_id', $user->id)
                    ->value('usage_count') ?? 0;

                if ($usageCount >= $coupon->usage_limit_per_user) {
                    throw ValidationException::withMessages([
                        'coupon_id' => [
                            'You have reached the usage limit for this coupon.',
                        ],
                    ]);
                }

                if ($coupon->discount_type === 'percentage') {

                    $discountPaise = (int) round(
                        ($subtotalPaise *
                            (float) $coupon->discount_value) / 100
                    );

                } elseif ($coupon->discount_type === 'fixed') {

                    $discountPaise = (int) round(
                        (float) $coupon->discount_value * 100
                    );
                }

                if ($coupon->maximum_discount !== null) {

                    $maximumDiscountPaise = (int) round(
                        (float) $coupon->maximum_discount * 100
                    );

                    $discountPaise = min(
                        $discountPaise,
                        $maximumDiscountPaise
                    );
                }

                $discountPaise = min(
                    $discountPaise,
                    $subtotalPaise
                );
            }

            $totalPaise = $subtotalPaise
                + $shippingPaise
                + $taxPaise
                - $discountPaise;

            // Generate a unique order number.
            do {
                $orderNumber = 'NOVA-' .
                    now()->format('Ymd') . '-' .
                    strtoupper(Str::random(8));

            } while (
                Order::where('order_number', $orderNumber)->exists()
            );

            // Create order with address and pricing snapshots.
            $order = Order::create([
                'user_id' => $user->id,
                'order_number' => $orderNumber,

                'address_snapshot' => $address->only([
                    'full_name',
                    'phone',
                    'address_line_1',
                    'address_line_2',
                    'city',
                    'state',
                    'postal_code',
                    'country',
                ]),

                'subtotal' => number_format(
                    $subtotalPaise / 100,
                    2,
                    '.',
                    ''
                ),

                'shipping_charge' => number_format(
                    $shippingPaise / 100,
                    2,
                    '.',
                    ''
                ),

                'discount' => number_format(
                    $discountPaise / 100,
                    2,
                    '.',
                    ''
                ),

                'tax_amount' => number_format(
                    $taxPaise / 100,
                    2,
                    '.',
                    ''
                ),

                'total_amount' => number_format(
                    $totalPaise / 100,
                    2,
                    '.',
                    ''
                ),

                'currency' => 'INR',
                'payment_method' => 'razorpay',
                'payment_status' => 'pending',
                'order_status' => 'pending',

                'coupon_id' => $coupon?->id,
                'coupon_code' => $coupon?->code,
            ]);

            // Create order item snapshots.
            foreach ($orderItemsData as $itemData) {

                $itemData['order_id'] = $order->id;

                OrderItem::create($itemData);
            }

            // Create pending payment record.
            Payment::create([
                'order_id' => $order->id,
                'payment_gateway' => 'razorpay',

                'amount' => number_format(
                    $totalPaise / 100,
                    2,
                    '.',
                    ''
                ),

                'currency' => 'INR',
                'payment_status' => 'pending',
            ]);

            // Save initial order status history.
            OrderStatusHistory::create([
                'order_id' => $order->id,
                'old_status' => null,
                'new_status' => 'pending',
                'changed_by' => $user->id,
                'note' => 'Order placed by customer.',
            ]);

            return $order;
        });

        // Step 2: Create actual Razorpay order outside DB transaction.
        try {

            $payment = $order->payments()->firstOrFail();

            // Calculate amount in paise from saved database order.
            $amountPaise = (int) round(
                (float) $order->total_amount * 100
            );

            $razorpayOrder = $razorpayService->createOrder([
                'receipt' => $order->order_number,
                'amount' => $amountPaise,
                'currency' => $order->currency,
            ]);

            // Save Razorpay order details in payment record.
            $payment->update([
                'gateway_order_id' => $razorpayOrder['id'],
                'gateway_response' => $razorpayOrder,
            ]);

        } catch (Throwable $e) {

            Log::error('Razorpay order creation failed.', [
                'order_id' => $order->id,
                'order_number' => $order->order_number,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'status' => false,
                'message' => 'Your order was created, but payment initialization failed. Please contact support before retrying.',
                'data' => [
                    'order_id' => $order->id,
                    'order_number' => $order->order_number,
                    'payment_status' => 'pending',
                ],
            ], 502);
        }

        // Step 3: Load updated order relationships.
        $order->load([
            'orderItems',
            'payments',
            'statusHistories',
        ]);

        // Step 4: Return Razorpay Checkout details to frontend.
        return response()->json([
            'status' => true,
            'message' => 'Order created successfully. Proceed to payment.',

            'data' => [
                'order' => $order,

                'payment' => [
                    'key_id' => config('services.razorpay.key'),
                    'razorpay_order_id' => $razorpayOrder['id'],
                    'amount' => $amountPaise,
                    'currency' => $order->currency,
                    'payment_gateway' => 'razorpay',
                ],
            ],
        ], 201);
    }

       
/**
 * Verify Razorpay payment for an existing order.
 */
public function verifyPayment(
    Request $request,
    RazorpayService $razorpayService
) {
    $validated = $request->validate([
        'order_id' => [
            'required',
            'integer',
            'exists:orders,id',
        ],
        'razorpay_order_id' => [
            'required',
            'string',
        ],
        'razorpay_payment_id' => [
            'required',
            'string',
        ],
        'razorpay_signature' => [
            'required',
            'string',
        ],
    ]);

    $user = $request->user();

    return DB::transaction(function () use (
        $validated,
        $user,
        $razorpayService
    ) {
        $order = Order::where('id', $validated['order_id'])
            ->where('user_id', $user->id)
            ->lockForUpdate()
            ->firstOrFail();

        $payment = Payment::where('order_id', $order->id)
            ->where('payment_gateway', 'razorpay')
            ->lockForUpdate()
            ->firstOrFail();

        // Prevent duplicate verification.
        if (
            $order->payment_status === 'paid' &&
            $payment->payment_status === 'paid'
        ) {
            return response()->json([
                'status' => true,
                'message' => 'Payment has already been verified.',
                'data' => [
                    'order_number' => $order->order_number,
                    'payment_status' => 'paid',
                ],
            ]);
        }

        // Verify Razorpay order ID against database.
        if (
            !$payment->gateway_order_id ||
            !hash_equals(
                $payment->gateway_order_id,
                $validated['razorpay_order_id']
            )
        ) {
            return response()->json([
                'status' => false,
                'message' => 'Invalid Razorpay order ID.',
            ], 422);
        }

        // Verify payment signature.
        $isValid = $razorpayService->verifyPaymentSignature(
            $validated['razorpay_order_id'],
            $validated['razorpay_payment_id'],
            $validated['razorpay_signature']
        );

        if (!$isValid) {
            return response()->json([
                'status' => false,
                'message' => 'Payment signature verification failed.',
            ], 422);
        }

        // Mark payment as successful only after valid signature.
        $payment->update([
            'gateway_payment_id' => $validated['razorpay_payment_id'],
            'gateway_signature' => $validated['razorpay_signature'],
            'payment_status' => 'paid',
            'paid_at' => now(),
        ]);

        $order->update([
            'payment_status' => 'paid',
        ]);

        // Save order status history.
        OrderStatusHistory::create([
            'order_id' => $order->id,
            'old_status' => $order->order_status,
            'new_status' => 'confirmed',
            'changed_by' => $user->id,
            'note' => 'Payment successfully verified through Razorpay.',
        ]);

        $order->update([
            'order_status' => 'confirmed',
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Payment verified successfully.',
            'data' => [
                'order_id' => $order->id,
                'order_number' => $order->order_number,
                'payment_status' => 'paid',
                'order_status' => 'confirmed',
                'razorpay_payment_id' => $payment->gateway_payment_id,
            ],
        ]);
    });
}


}
