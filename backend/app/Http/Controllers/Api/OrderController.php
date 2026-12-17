<?php

namespace App\Http\Controllers\Api;


use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\OrderStatusHistory;
use App\Models\Coupon;
use App\Models\CouponUsage;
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
     * Create order and initialize Razorpay payment.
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

        // Step 1: Create NOVA order inside transaction.
        $order = DB::transaction(function () use ($validated, $user) {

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

            // Lock cart items during order creation.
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
                    // Original cart item reference.
                    'cart_item_id' => $cartItem->id,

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

            // Validate coupon.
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

                $usageCount = CouponUsage::where('coupon_id', $coupon->id)
                    ->where('user_id', $user->id)
                    ->value('usage_count') ?? 0;

                // Null usage limit means unlimited usage.
                if (
                    $coupon->usage_limit_per_user !== null &&
                    $usageCount >= $coupon->usage_limit_per_user
                ) {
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

            // Generate unique order number.
            do {
                $orderNumber = 'NOVA-' .
                    now()->format('Ymd') . '-' .
                    strtoupper(Str::random(8));

            } while (
                Order::where('order_number', $orderNumber)->exists()
            );

            // Create order.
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

            // Create pending payment.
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

            // Initial status history.
            OrderStatusHistory::create([
                'order_id' => $order->id,
                'old_status' => null,
                'new_status' => 'pending',
                'changed_by' => $user->id,
                'note' => 'Order placed by customer.',
            ]);

            return $order;
        });

        // Step 2: Initialize Razorpay outside transaction.
        try {

            $payment = $order->payments()->firstOrFail();

            $amountPaise = (int) round(
                (float) $order->total_amount * 100
            );

            $razorpayOrder = $razorpayService->createOrder([
                'receipt' => $order->order_number,
                'amount' => $amountPaise,
                'currency' => $order->currency,
            ]);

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

        $order->load([
            'orderItems',
            'payments',
            'statusHistories',
        ]);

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
 * Retry Razorpay payment for an existing pending order.
 */
public function retryPayment(
    Request $request,
    $id,
    RazorpayService $razorpayService
) {
    $user = $request->user();

    // Step 1: Find customer's pending order.
    $order = Order::where('id', $id)
        ->where('user_id', $user->id)
        ->firstOrFail();

    // Do not allow retry for paid or cancelled orders.
    if (
        $order->payment_status === 'paid' ||
        $order->order_status !== 'pending'
    ) {
        return response()->json([
            'status' => false,
            'message' => 'Payment cannot be retried for this order.',
        ], 422);
    }

    // Step 2: Create a new payment attempt.
    $payment = DB::transaction(function () use ($order, $user) {

        $lockedOrder = Order::where('id', $order->id)
            ->where('user_id', $user->id)
            ->lockForUpdate()
            ->firstOrFail();

        if ($lockedOrder->payment_status === 'paid') {
            throw ValidationException::withMessages([
                'payment' => [
                    'This order has already been paid.',
                ],
            ]);
        }

        if ($lockedOrder->order_status !== 'pending') {
            throw ValidationException::withMessages([
                'payment' => [
                    'Payment cannot be retried for this order.',
                ],
            ]);
        }

        $alreadyPaid = $lockedOrder->payments()
            ->where('payment_status', 'paid')
            ->exists();

        if ($alreadyPaid) {
            throw ValidationException::withMessages([
                'payment' => [
                    'A successful payment already exists for this order.',
                ],
            ]);
        }

        return $lockedOrder->payments()->create([
            'payment_gateway' => 'razorpay',
            'amount' => $lockedOrder->total_amount,
            'currency' => $lockedOrder->currency,
            'payment_status' => 'pending',
        ]);
    });

    // Step 3: Create a fresh Razorpay order for this attempt.
    try {

        $amountPaise = (int) round(
            (float) $order->total_amount * 100
        );

        $razorpayOrder = $razorpayService->createOrder([
            'receipt' => $order->order_number . '-' .
                strtoupper(Str::random(6)),
            'amount' => $amountPaise,
            'currency' => $order->currency,
        ]);

        $payment->update([
            'gateway_order_id' => $razorpayOrder['id'],
            'gateway_response' => $razorpayOrder,
        ]);

    } catch (Throwable $e) {

        $payment->update([
            'payment_status' => 'failed',
            'gateway_response' => [
                'error' => 'Razorpay payment initialization failed.',
            ],
        ]);

        Log::error('Razorpay retry initialization failed.', [
            'order_id' => $order->id,
            'payment_id' => $payment->id,
            'error' => $e->getMessage(),
        ]);

        return response()->json([
            'status' => false,
            'message' => 'Unable to initialize payment. Please try again.',
        ], 502);
    }

    return response()->json([
        'status' => true,
        'message' => 'Payment retry initialized successfully.',
        'data' => [
            'order' => $order->load([
                'orderItems',
                'payments',
                'statusHistories',
            ]),
            'payment' => [
                'key_id' => config('services.razorpay.key'),
                'razorpay_order_id' => $razorpayOrder['id'],
                'amount' => $amountPaise,
                'currency' => $order->currency,
                'payment_gateway' => 'razorpay',
            ],
        ],
    ]);
}


    /**
     * Verify Razorpay payment using signature and
     * actual payment details fetched from Razorpay.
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

        // Step 1: Get customer's order and payment.
        $order = Order::where('id', $validated['order_id'])
            ->where('user_id', $user->id)
            ->firstOrFail();

        // Find the exact payment attempt using Razorpay order ID.
$payment = Payment::where('order_id', $order->id)
    ->where('payment_gateway', 'razorpay')
    ->where(
        'gateway_order_id',
        $validated['razorpay_order_id']
    )
    ->firstOrFail();

        // Idempotency check.
if ($order->payment_status === 'paid') {
    return response()->json([
        'status' => true,
        'message' => 'Payment has already been verified.',
        'data' => [
            'order_id' => $order->id,
            'order_number' => $order->order_number,
            'payment_status' => 'paid',
            'order_status' => $order->order_status,
        ],
    ]);
}

        // Verify gateway order ID against database.
        if (
            !$payment->gateway_order_id ||
            !hash_equals(
                (string) $payment->gateway_order_id,
                $validated['razorpay_order_id']
            )
        ) {
            return response()->json([
                'status' => false,
                'message' => 'Invalid Razorpay order ID.',
            ], 422);
        }

        // Step 2: Verify payment signature.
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

        // Step 3: Fetch actual payment details from Razorpay.
        try {

            $razorpayPayment = $razorpayService->fetchPayment(
                $validated['razorpay_payment_id']
            );

        } catch (Throwable $e) {

            Log::error('Razorpay payment fetch failed.', [
                'order_id' => $order->id,
                'payment_id' => $validated['razorpay_payment_id'],
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'status' => false,
                'message' => 'Unable to verify payment with Razorpay. Please try again.',
            ], 502);
        }

        // Step 4: Verify fetched payment details.
        $expectedAmountPaise = (int) round(
            (float) $order->total_amount * 100
        );

        if (
            ($razorpayPayment['order_id'] ?? null) !==
                $payment->gateway_order_id ||

            ($razorpayPayment['status'] ?? null) !== 'captured' ||

            (int) ($razorpayPayment['amount'] ?? 0) !==
                $expectedAmountPaise ||

            strtoupper($razorpayPayment['currency'] ?? '') !==
                strtoupper($order->currency)
        ) {
            Log::warning('Razorpay payment details mismatch.', [
                'order_id' => $order->id,
                'razorpay_payment_id' => $validated['razorpay_payment_id'],
                'razorpay_response' => $razorpayPayment,
            ]);

            return response()->json([
                'status' => false,
                'message' => 'Payment details could not be verified. Please contact support if money was deducted.',
            ], 422);
        }

        // Step 5: Update database atomically.
        return DB::transaction(function () use (
            $validated,
            $user,
            $razorpayPayment
        ) {

            $order = Order::where('id', $validated['order_id'])
                ->where('user_id', $user->id)
                ->lockForUpdate()
                ->firstOrFail();

            // Lock the exact payment attempt being verified.
$payment = Payment::where('order_id', $order->id)
    ->where('payment_gateway', 'razorpay')
    ->where(
        'gateway_order_id',
        $validated['razorpay_order_id']
    )
    ->lockForUpdate()
    ->firstOrFail();

            // Prevent duplicate stock/coupon/cart updates.
           if ($order->payment_status === 'paid') {
                return response()->json([
                    'status' => true,
                    'message' => 'Payment has already been verified.',
                    'data' => [
                        'order_id' => $order->id,
                        'order_number' => $order->order_number,
                        'payment_status' => 'paid',
                        'order_status' => $order->order_status,
                    ],
                ]);
            }

            // Recheck gateway order ID.
            if (
                !$payment->gateway_order_id ||
                !hash_equals(
                    (string) $payment->gateway_order_id,
                    $validated['razorpay_order_id']
                )
            ) {
                return response()->json([
                    'status' => false,
                    'message' => 'Invalid Razorpay order ID.',
                ], 422);
            }

            // Do not allow one payment ID to be used for another order.
            $existingPayment = Payment::where(
                'gateway_payment_id',
                $validated['razorpay_payment_id']
            )
                ->where('id', '!=', $payment->id)
                ->exists();

            if ($existingPayment) {
                return response()->json([
                    'status' => false,
                    'message' => 'This Razorpay payment is already linked to another order.',
                ], 422);
            }

            // Step 6: Check stock for all order items first.
            $orderItems = OrderItem::where('order_id', $order->id)
                ->lockForUpdate()
                ->get();

            $inventoryAvailable = true;
            $inventoryIssues = [];

            foreach ($orderItems as $item) {

                $product = Product::whereKey($item->product_id)
                    ->lockForUpdate()
                    ->first();

               if (!$product || !$product->status) {
    $inventoryAvailable = false;
    $inventoryIssues[] = $item->product_name .
        ' is no longer available or inactive.';
    continue;
}

                if ($item->product_variant_id !== null) {

                    $variant = ProductVariant::whereKey(
                        $item->product_variant_id
                    )
                        ->lockForUpdate()
                        ->first();

                    if (
    !$variant ||
    $variant->product_id != $product->id ||
    !$variant->status ||
    $variant->stock < $item->quantity
) {
                        $inventoryAvailable = false;
                        $inventoryIssues[] = $item->product_name .
                            ' does not have enough variant stock.';
                    }

                } elseif ($product->stock < $item->quantity) {

                    $inventoryAvailable = false;
                    $inventoryIssues[] = $item->product_name .
                        ' does not have enough stock.';
                }
            }

            // Step 7: Deduct stock only if every item is available.
            if ($inventoryAvailable) {

                foreach ($orderItems as $item) {

                    if ($item->product_variant_id !== null) {

                        $variant = ProductVariant::whereKey(
                            $item->product_variant_id
                        )
                            ->lockForUpdate()
                            ->firstOrFail();

                        $variant->decrement(
                            'stock',
                            $item->quantity
                        );

                    } else {

                        $product = Product::whereKey($item->product_id)
                            ->lockForUpdate()
                            ->firstOrFail();

                        $product->decrement(
                            'stock',
                            $item->quantity
                        );
                    }
                }
            }

            // Step 8: Record coupon usage after successful payment.
            if ($order->coupon_id) {

                $coupon = Coupon::whereKey($order->coupon_id)
                    ->lockForUpdate()
                    ->first();

                if ($coupon) {

                    $couponUsage = CouponUsage::where(
                        'coupon_id',
                        $coupon->id
                    )
                        ->where('user_id', $user->id)
                        ->lockForUpdate()
                        ->first();

                    if ($couponUsage) {

                        $couponUsage->increment('usage_count');

                    } else {

                        CouponUsage::create([
                            'coupon_id' => $coupon->id,
                            'user_id' => $user->id,
                            'usage_count' => 1,
                        ]);
                    }
                }
            }

            // Step 9: Remove only purchased quantities from cart.
            foreach ($orderItems as $item) {

                if (!$item->cart_item_id) {
                    continue;
                }

                $cartItem = $user->cartItems()
                    ->whereKey($item->cart_item_id)
                    ->lockForUpdate()
                    ->first();

                // Cart row may have been deleted or replaced.
                if (!$cartItem) {
                    continue;
                }

                if ($cartItem->quantity > $item->quantity) {

                    $cartItem->decrement(
                        'quantity',
                        $item->quantity
                    );

                } else {

                    $cartItem->delete();
                }
            }

            // Step 10: Mark payment as paid.
            $payment->update([
                'gateway_payment_id' =>
                    $validated['razorpay_payment_id'],

                'gateway_signature' =>
                    $validated['razorpay_signature'],

                'payment_status' => 'paid',
                'paid_at' => now(),
                'gateway_response' => $razorpayPayment,
            ]);

            $oldStatus = $order->order_status;

            $newStatus = $inventoryAvailable
                ? 'confirmed'
                : $oldStatus;
                
            $order->update([
    'payment_status' => 'paid',
    'order_status' => $newStatus,
    'stock_deducted' => $inventoryAvailable,
    'stock_restored' => false,
]);


            // Save history when order status changes.
            if ($inventoryAvailable && $oldStatus !== 'confirmed') {

                OrderStatusHistory::create([
                    'order_id' => $order->id,
                    'old_status' => $oldStatus,
                    'new_status' => 'confirmed',
                    'changed_by' => $user->id,
                    'note' => 'Payment successfully verified through Razorpay.',
                ]);
            }

            // Log paid orders that need inventory review.
            if (!$inventoryAvailable) {

                Log::warning(
                    'Payment captured but inventory needs manual review.',
                    [
                        'order_id' => $order->id,
                        'order_number' => $order->order_number,
                        'inventory_issues' => $inventoryIssues,
                    ]
                );
            }

            return response()->json([
                'status' => true,

                'message' => $inventoryAvailable
                    ? 'Payment verified successfully.'
                    : 'Payment received successfully. Your order is pending inventory review.',

                'data' => [
                    'order_id' => $order->id,
                    'order_number' => $order->order_number,
                    'payment_status' => 'paid',
                    'order_status' => $newStatus,
                    'razorpay_payment_id' =>
                        $payment->gateway_payment_id,
                    'inventory_review_required' =>
                        !$inventoryAvailable,
                ],
            ]);
        });
    }


/**
 * Get authenticated customer's orders.
 */
/**
 * Get authenticated customer's paid orders only.
 */

/**
 * Get authenticated customer's paid orders with product images.
 */


/**
 * Get all customer orders for admin.
 * Supports search, status, payment, date and amount filters.
 */
public function adminIndex(Request $request)
{
    $validated = $request->validate([
        'search' => ['nullable', 'string', 'max:100'],
        'order_status' => ['nullable', 'string', 'max:50'],
        'payment_status' => ['nullable', 'string', 'max:50'],
        'from_date' => ['nullable', 'date'],
        'to_date' => [
            'nullable',
            'date',
            'after_or_equal:from_date',
        ],
        'min_amount' => ['nullable', 'numeric', 'min:0'],
        'max_amount' => [
            'nullable',
            'numeric',
            'min:0',
            'gte:min_amount',
        ],
        'cancellation_status' => [
    'nullable',
    'in:requested,approved,rejected',
],
        'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
    ]);

    $query = Order::query()
        ->with([
            'user:id,name,email',
            'orderItems:id,order_id,product_name,quantity,total_price',
            'payments:id,order_id,payment_gateway,amount,currency,payment_status,paid_at',
        ]);

    // Search by order number or customer name/email.
    if (!empty($validated['search'])) {
        $search = $validated['search'];

        $query->where(function ($q) use ($search) {
            $q->where('order_number', 'LIKE', "%{$search}%")
                ->orWhereHas('user', function ($userQuery) use ($search) {
                    $userQuery->where('name', 'LIKE', "%{$search}%")
                        ->orWhere('email', 'LIKE', "%{$search}%");
                });
        });
    }

    // Filter by order status.
    if (!empty($validated['order_status'])) {
        $query->where(
            'order_status',
            $validated['order_status']
        );
    }

    // Filter by payment status.
    if (!empty($validated['payment_status'])) {
        $query->where(
            'payment_status',
            $validated['payment_status']
        );
    }

      // Filter by cancellation status.
if (!empty($validated['cancellation_status'])) {
    $query->where(
        'cancellation_status',
        $validated['cancellation_status']
    );
}

    // Filter by order date.
    if (!empty($validated['from_date'])) {
        $query->whereDate(
            'created_at',
            '>=',
            $validated['from_date']
        );
    }

    if (!empty($validated['to_date'])) {
        $query->whereDate(
            'created_at',
            '<=',
            $validated['to_date']
        );
    }

    // Filter by total order amount.
    if (isset($validated['min_amount'])) {
        $query->where(
            'total_amount',
            '>=',
            $validated['min_amount']
        );
    }

    if (isset($validated['max_amount'])) {
        $query->where(
            'total_amount',
            '<=',
            $validated['max_amount']
        );
    }

    $orders = $query
        ->latest()
        ->paginate($validated['per_page'] ?? 10)
        ->withQueryString();

    return response()->json([
        'status' => true,
        'message' => 'All orders fetched successfully.',
        'data' => $orders,
    ]);
}


/**
 * Get complete details of a specific order for admin.
 */
public function adminShow($id)
{
    $order = Order::with([
        'user:id,name,email',

        'orderItems.product.images' => function ($query) {
            $query->where('is_active', true)
                ->orderByDesc('is_primary')
                ->orderBy('sort_order');
        },

        'orderItems.variant.images' => function ($query) {
            $query->where('is_active', true)
                ->orderByDesc('is_primary')
                ->orderBy('sort_order');
        },

        'payments',
        'refunds',
        'statusHistories',
        'statusHistories.changedBy:id,name',
        'cancellationReviewedBy:id,name',
        'coupon',
        'invoice',
    ])->findOrFail($id);

    // Attach correct product image to every order item.
    $order->orderItems->each(function ($item) {

        $product = $item->product;

        // Default: Parent product image.
        $primaryImage = $product?->images?->first();

        // Prioritize selected variant image.
        $variantImage = $item->variant?->images?->first();

        if ($variantImage) {
            $primaryImage = $variantImage;
        }

        // Generate image URL.
        $imageUrl = null;

        if ($primaryImage) {
            $imageUrl = asset('storage/' . $primaryImage->image);
        } elseif ($product?->image) {
            $imageUrl = asset('storage/' . $product->image);
        }

        $item->setAttribute('image_url', $imageUrl);
    });

    return response()->json([
        'status' => true,
        'message' => 'Order details fetched successfully.',
        'data' => $order,
    ]);
}



/**
 * Update order status by admin.
 * Allowed flow:
 * Confirmed -> Processing -> Shipped -> Delivered
 */
public function updateOrderStatus(Request $request, $id)
{
    $validated = $request->validate([
        'order_status' => [
            'required',
            'in:processing,shipped,delivered',
        ],
        'note' => [
            'nullable',
            'string',
            'max:1000',
        ],
    ]);

    return DB::transaction(function () use (
        $validated,
        $id,
        $request
    ) {

        // Lock order to prevent simultaneous status updates.
        $order = Order::whereKey($id)
            ->lockForUpdate()
            ->firstOrFail();

        $oldStatus = $order->order_status;
        $newStatus = $validated['order_status'];

        // Only paid orders can enter processing workflow.
        if ($order->payment_status !== 'paid') {
            throw ValidationException::withMessages([
                'order_status' => [
                    'Only paid orders can be processed.',
                ],
            ]);
        }

        // Define allowed status transitions.
        $allowedTransitions = [
            'confirmed' => 'processing',
            'processing' => 'shipped',
            'shipped' => 'delivered',
        ];

        if (
            !isset($allowedTransitions[$oldStatus]) ||
            $allowedTransitions[$oldStatus] !== $newStatus
        ) {
            throw ValidationException::withMessages([
                'order_status' => [
                    "Order cannot be changed from {$oldStatus} to {$newStatus}.",
                ],
            ]);
        }

        // Update order status.
        $order->update([
            'order_status' => $newStatus,
        ]);

        // Save status change history.
        OrderStatusHistory::create([
            'order_id' => $order->id,
            'old_status' => $oldStatus,
            'new_status' => $newStatus,
            'changed_by' => $request->user()->id,
            'note' => $validated['note'] ?? null,
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Order status updated successfully.',
            'data' => [
                'order_id' => $order->id,
                'order_number' => $order->order_number,
                'old_status' => $oldStatus,
                'new_status' => $newStatus,
                'payment_status' => $order->payment_status,
            ],
        ]);
    });
}




/**
 * Get authenticated customer's paid orders with product images and refunds.
 */
public function myOrders(Request $request)
{
    $orders = Order::where('user_id', $request->user()->id)
        ->where('payment_status', 'paid')
        ->whereHas('payments', function ($query) {
            $query->where('payment_status', 'paid');
        })
        ->with([
            'orderItems.product.images' => function ($query) {
                $query->where('is_active', true)
                    ->orderByDesc('is_primary')
                    ->orderBy('sort_order');
            },

            'payments:id,order_id,payment_gateway,amount,currency,payment_status,payment_method,paid_at,created_at',

            'refunds:id,payment_id,amount,currency,status,processed_at,created_at',
        ])
        ->latest()
        ->paginate(10);

    // Process every order in the paginated collection.
    $orders->getCollection()->each(function ($order) {

        // Attach image URL to every order item.
        $order->orderItems->each(function ($item) {

            $product = $item->product;

            // Default: Parent product image.
            $primaryImage = $product?->images?->first();

            // Prioritize selected variant image.
            if ($item->product_variant_id) {

                $variant = ProductVariant::where('product_id', $item->product_id)
                    ->where('id', $item->product_variant_id)
                    ->with([
                        'images' => function ($query) {
                            $query->where('is_active', true)
                                ->orderByDesc('is_primary')
                                ->orderBy('sort_order');
                        }
                    ])
                    ->first();

                $variantImage = $variant?->images?->first();

                if ($variantImage) {
                    $primaryImage = $variantImage;
                }
            }

            // Generate image URL.
            $imageUrl = null;

            if ($primaryImage) {
                $imageUrl = asset('storage/' . $primaryImage->image);
            } elseif ($product?->image) {
                // Legacy product image fallback.
                $imageUrl = asset('storage/' . $product->image);
            }

            $item->setAttribute('image_url', $imageUrl);
        });

        // Expose only customer-safe refund information.
        $order->setAttribute(
            'refunds',
            $order->refunds->map(function ($refund) {
                return [
                    'id' => $refund->id,
                    'amount' => $refund->amount,
                    'currency' => $refund->currency,
                    'status' => $refund->status,
                    'processed_at' => $refund->processed_at,
                    'created_at' => $refund->created_at,
                ];
            })->values()
        );
    });

    return response()->json([
        'status' => true,
        'message' => 'Your paid orders fetched successfully.',
        'data' => $orders,
    ]);
}



/**
 * Get details of a specific customer's order.
 */
/**
 * Get details of a specific paid order.
 */



/**
 * Get details of a specific customer's paid order.
 */
public function orderDetails(Request $request, $id)
{
    $order = Order::where('id', $id)
        ->where('user_id', $request->user()->id)
        ->where('payment_status', 'paid')
        ->whereHas('payments', function ($query) {
            $query->where('payment_status', 'paid');
        })
        ->with([
            'orderItems.product.images' => function ($query) {
                $query->where('is_active', true)
                    ->orderByDesc('is_primary')
                    ->orderBy('sort_order');
            },

            'payments:id,order_id,payment_gateway,amount,currency,payment_status,payment_method,paid_at,created_at',

            'statusHistories',

            'refunds:id,payment_id,amount,currency,status,processed_at,created_at',
        ])
        ->firstOrFail();

    // Attach correct image URL to every order item.
    $order->orderItems->each(function ($item) {

        $product = $item->product;

        // Default: Parent product image.
        $primaryImage = $product?->images?->first();

        // Prioritize selected variant image.
        if ($item->product_variant_id) {

            $variant = ProductVariant::where('product_id', $item->product_id)
                ->where('id', $item->product_variant_id)
                ->with([
                    'images' => function ($query) {
                        $query->where('is_active', true)
                            ->orderByDesc('is_primary')
                            ->orderBy('sort_order');
                    }
                ])
                ->first();

            $variantImage = $variant?->images?->first();

            if ($variantImage) {
                $primaryImage = $variantImage;
            }
        }

        // Generate final image URL.
        $imageUrl = null;

        if ($primaryImage) {
            $imageUrl = asset('storage/' . $primaryImage->image);
        } elseif ($product?->image) {
            // Legacy product image fallback.
            $imageUrl = asset('storage/' . $product->image);
        }

        $item->setAttribute('image_url', $imageUrl);
    });

    // Expose only customer-safe refund information.
    $order->setAttribute(
        'refunds',
        $order->refunds->map(function ($refund) {
            return [
                'id' => $refund->id,
                'amount' => $refund->amount,
                'currency' => $refund->currency,
                'status' => $refund->status,
                'processed_at' => $refund->processed_at,
                'created_at' => $refund->created_at,
            ];
        })->values()
    );

    return response()->json([
        'status' => true,
        'message' => 'Order details fetched successfully.',
        'data' => $order,
    ]);
}



/**
 * Submit a cancellation request for the authenticated customer's order.
 */
public function requestCancellation(Request $request, $id)
{
    $validated = $request->validate([
        'reason' => [
            'required',
            'string',
            'max:1000',
        ],
    ]);

    $user = $request->user();

    return DB::transaction(function () use (
        $validated,
        $id,
        $user
    ) {
        // Find and lock only the authenticated customer's order.
        $order = Order::whereKey($id)
            ->where('user_id', $user->id)
            ->lockForUpdate()
            ->firstOrFail();

        // Only successfully paid orders can request cancellation.
        if (
            $order->payment_status !== 'paid' ||
            !$order->payments()
                ->where('payment_status', 'paid')
                ->exists()
        ) {
            throw ValidationException::withMessages([
                'order' => [
                    'Only successfully paid orders can be cancelled.',
                ],
            ]);
        }

        // Cancellation is allowed before shipment.
        $allowedStatuses = [
            'pending',
            'confirmed',
            'processing',
        ];

        if (!in_array($order->order_status, $allowedStatuses, true)) {
            throw ValidationException::withMessages([
                'order' => [
                    'This order is not eligible for cancellation.',
                ],
            ]);
        }

        // Prevent duplicate pending cancellation requests.
        if ($order->cancellation_status === 'requested') {
            throw ValidationException::withMessages([
                'cancellation' => [
                    'A cancellation request has already been submitted for this order.',
                ],
            ]);
        }

        // Save the cancellation request.
        $order->update([
            'cancellation_reason' => $validated['reason'],
            'cancellation_status' => 'requested',
            'cancellation_requested_at' => now(),

            // Clear any previous review information.
            'cancellation_reviewed_by' => null,
            'cancellation_reviewed_at' => null,
            'cancellation_admin_note' => null,
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Your cancellation request has been submitted successfully.',
            'data' => [
                'order_id' => $order->id,
                'order_number' => $order->order_number,
                'order_status' => $order->order_status,
                'cancellation_status' => $order->cancellation_status,
                'cancellation_reason' => $order->cancellation_reason,
                'cancellation_requested_at' => $order->cancellation_requested_at,
            ],
        ]);
    });
}


/**
 * Approve a customer's cancellation request.
 * Restore stock and reverse coupon usage when applicable.
 */
public function approveCancellation(Request $request, $id)
{
    $validated = $request->validate([
        'note' => ['nullable', 'string', 'max:1000'],
    ]);

    return DB::transaction(function () use ($request, $id, $validated) {

        $order = Order::whereKey($id)
            ->lockForUpdate()
            ->firstOrFail();

        // Only requested cancellations can be approved.
        if ($order->cancellation_status !== 'requested') {
            throw ValidationException::withMessages([
                'cancellation' => [
                    'This order does not have a pending cancellation request.',
                ],
            ]);
        }

        // Order must still be eligible for cancellation.
        if (!in_array($order->order_status, [
            'pending',
            'confirmed',
            'processing',
        ], true)) {
            throw ValidationException::withMessages([
                'order' => [
                    'This order is no longer eligible for cancellation.',
                ],
            ]);
        }

        // Verify successful payment.
        if (
            $order->payment_status !== 'paid' ||
            !$order->payments()
                ->where('payment_status', 'paid')
                ->exists()
        ) {
            throw ValidationException::withMessages([
                'payment' => [
                    'A successfully paid order is required for cancellation approval.',
                ],
            ]);
        }

        $oldStatus = $order->order_status;
        $stockRestorationComplete = true;

        // Restore stock only if it was previously deducted.
        if ($order->stock_deducted && !$order->stock_restored) {

            $orderItems = OrderItem::where('order_id', $order->id)
                ->lockForUpdate()
                ->get();

            foreach ($orderItems as $item) {

                if ($item->product_variant_id !== null) {

                    $variant = ProductVariant::whereKey(
                        $item->product_variant_id
                    )
                        ->where('product_id', $item->product_id)
                        ->lockForUpdate()
                        ->first();

                    if (!$variant) {
                        $stockRestorationComplete = false;

                        Log::warning(
                            'Unable to restore stock for missing order variant.',
                            [
                                'order_id' => $order->id,
                                'order_item_id' => $item->id,
                                'variant_id' => $item->product_variant_id,
                            ]
                        );

                        continue;
                    }

                    $variant->increment('stock', $item->quantity);

                } else {

                    $product = Product::whereKey($item->product_id)
                        ->lockForUpdate()
                        ->first();

                    if (!$product) {
                        $stockRestorationComplete = false;

                        Log::warning(
                            'Unable to restore stock for missing order product.',
                            [
                                'order_id' => $order->id,
                                'order_item_id' => $item->id,
                                'product_id' => $item->product_id,
                            ]
                        );

                        continue;
                    }

                    $product->increment('stock', $item->quantity);
                }
            }

            if ($stockRestorationComplete) {
                $order->stock_restored = true;
            }
        }

        // Reverse coupon usage for this successfully paid order.
        if ($order->coupon_id) {

            $couponUsage = CouponUsage::where(
                'coupon_id',
                $order->coupon_id
            )
                ->where('user_id', $order->user_id)
                ->lockForUpdate()
                ->first();

            if ($couponUsage && $couponUsage->usage_count > 0) {
                $couponUsage->decrement('usage_count');
            }
        }

        // Approve cancellation.
        $order->update([
            'order_status' => 'cancelled',
            'cancellation_status' => 'approved',
            'cancellation_reviewed_by' => $request->user()->id,
            'cancellation_reviewed_at' => now(),
            'cancellation_admin_note' => $validated['note'] ?? null,
        ]);

        // Record order status history.
        OrderStatusHistory::create([
            'order_id' => $order->id,
            'old_status' => $oldStatus,
            'new_status' => 'cancelled',
            'changed_by' => $request->user()->id,
            'note' => $validated['note']
                ?? 'Customer cancellation request approved by admin.',
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Cancellation request approved successfully.',
            'data' => [
                'order_id' => $order->id,
                'order_number' => $order->order_number,
                'old_status' => $oldStatus,
                'order_status' => $order->order_status,
                'cancellation_status' => $order->cancellation_status,
                'stock_deducted' => $order->stock_deducted,
                'stock_restored' => $order->stock_restored,
                'payment_status' => $order->payment_status,
                'refund_required' => true,
            ],
        ]);
    });
}


/**
 * Reject a customer's cancellation request.
 */
public function rejectCancellation(Request $request, $id)
{
    $validated = $request->validate([
        'note' => ['required', 'string', 'max:1000'],
    ]);

    return DB::transaction(function () use ($request, $id, $validated) {

        $order = Order::whereKey($id)
            ->lockForUpdate()
            ->firstOrFail();

        if ($order->cancellation_status !== 'requested') {
            throw ValidationException::withMessages([
                'cancellation' => [
                    'This order does not have a pending cancellation request.',
                ],
            ]);
        }

        $order->update([
            'cancellation_status' => 'rejected',
            'cancellation_reviewed_by' => $request->user()->id,
            'cancellation_reviewed_at' => now(),
            'cancellation_admin_note' => $validated['note'],
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Cancellation request rejected successfully.',
            'data' => [
                'order_id' => $order->id,
                'order_number' => $order->order_number,
                'order_status' => $order->order_status,
                'cancellation_status' => $order->cancellation_status,
                'cancellation_admin_note' => $order->cancellation_admin_note,
            ],
        ]);
    });
}



}
