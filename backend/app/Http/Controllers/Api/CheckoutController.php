<?php

namespace App\Http\Controllers\Api;


use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class CheckoutController extends Controller
{
    /**
     * Validate checkout details, calculate prices
     * and apply a valid coupon.
     */
    public function checkout(Request $request)
    {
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

        // Verify that the address belongs to the logged-in customer.
        $address = $user->addresses()
            ->where('id', $validated['address_id'])
            ->first();

        if (!$address) {
            throw ValidationException::withMessages([
                'address_id' => ['The selected delivery address is invalid.'],
            ]);
        }

        // Fetch cart items with their products and variants.
        $cartItems = $user->cartItems()
            ->with([
                'product.images',
                'variant.images',
            ])
            ->get();

        if ($cartItems->isEmpty()) {
            throw ValidationException::withMessages([
                'cart' => ['Your cart is empty.'],
            ]);
        }

        $subtotalPaise = 0;
        $calculatedItems = [];

        // Validate availability and calculate each item's price.
        foreach ($cartItems as $item) {

            $product = $item->product;

            if (!$product) {
                throw ValidationException::withMessages([
                    'cart' => ['A product in your cart is no longer available.'],
                ]);
            }

            if (!$product->status) {
                throw ValidationException::withMessages([
                    'cart' => [
                        $product->name . ' is currently unavailable.',
                    ],
                ]);
            }

            $variant = null;

            // Validate selected variant, if applicable.
            if ($item->product_variant_id !== null) {

                $variant = $item->variant;

                if (!$variant) {
                    throw ValidationException::withMessages([
                        'cart' => [
                            'A selected product variant is no longer available.',
                        ],
                    ]);
                }

                if ($variant->product_id !== $product->id) {
                    throw ValidationException::withMessages([
                        'cart' => [
                            'Invalid variant selected for ' . $product->name . '.',
                        ],
                    ]);
                }

                if (!$variant->status) {
                    throw ValidationException::withMessages([
                        'cart' => [
                            $product->name . ' selected variant is unavailable.',
                        ],
                    ]);
                }

                if ($variant->stock < $item->quantity) {
                    throw ValidationException::withMessages([
                        'cart' => [
                            $product->name . ' has only ' .
                            $variant->stock .
                            ' units available for the selected variant.',
                        ],
                    ]);
                }

                $unitPrice = (float) $variant->price;

            } else {

                if ($product->stock < $item->quantity) {
                    throw ValidationException::withMessages([
                        'cart' => [
                            $product->name . ' has only ' .
                            $product->stock .
                            ' units available.',
                        ],
                    ]);
                }

                $unitPrice = (float) $product->price;
            }

            // Calculate using paise to avoid monetary rounding issues.
            $unitPricePaise = (int) round($unitPrice * 100);

            $lineTotalPaise = $unitPricePaise * (int) $item->quantity;

            $subtotalPaise += $lineTotalPaise;

            $itemData = $item->toArray();

            $itemData['unit_price'] = number_format(
                $unitPricePaise / 100,
                2,
                '.',
                ''
            );

            $itemData['line_total'] = number_format(
                $lineTotalPaise / 100,
                2,
                '.',
                ''
            );

            $calculatedItems[] = $itemData;
        }

        // Shipping and tax are zero until configured.
        $shippingPaise = 0;
        $taxPaise = 0;
        $discountPaise = 0;

        $appliedCoupon = null;

        // Apply coupon only when customer has selected one.
        if (!empty($validated['coupon_id'])) {

            $coupon = \App\Models\Coupon::where(
                'id',
                $validated['coupon_id']
            )->first();

            if (!$coupon || !$coupon->is_active) {
                throw ValidationException::withMessages([
                    'coupon_id' => ['This coupon is invalid or inactive.'],
                ]);
            }

            // Check coupon start date.
            if (
                $coupon->start_date &&
                now()->lt($coupon->start_date)
            ) {
                throw ValidationException::withMessages([
                    'coupon_id' => ['This coupon is not available yet.'],
                ]);
            }

            // Check coupon expiry date.
            if (
                $coupon->expiry_date &&
                now()->gt($coupon->expiry_date)
            ) {
                throw ValidationException::withMessages([
                    'coupon_id' => ['This coupon has expired.'],
                ]);
            }

            // Check minimum order amount.
            $minimumAmountPaise = (int) round(
                (float) $coupon->minimum_order_amount * 100
            );

            if ($subtotalPaise < $minimumAmountPaise) {
                throw ValidationException::withMessages([
                    'coupon_id' => [
                        'Minimum order amount for this coupon is ₹' .
                        number_format(
                            (float) $coupon->minimum_order_amount,
                            2
                        ) . '.',
                    ],
                ]);
            }

            // Check how many times this customer has used the coupon.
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

            // Calculate fixed or percentage discount.
            if ($coupon->discount_type === 'percentage') {

                $discountPaise = (int) round(
                    ($subtotalPaise * (float) $coupon->discount_value) / 100
                );

            } elseif ($coupon->discount_type === 'fixed') {

                $discountPaise = (int) round(
                    (float) $coupon->discount_value * 100
                );
            }

            // Apply maximum discount limit if configured.
            if ($coupon->maximum_discount !== null) {

                $maximumDiscountPaise = (int) round(
                    (float) $coupon->maximum_discount * 100
                );

                $discountPaise = min(
                    $discountPaise,
                    $maximumDiscountPaise
                );
            }

            // Discount cannot exceed the subtotal.
            $discountPaise = min(
                $discountPaise,
                $subtotalPaise
            );

            $appliedCoupon = [
                'id' => $coupon->id,
                'code' => $coupon->code,
                'discount_type' => $coupon->discount_type,
                'discount_value' => number_format(
                    (float) $coupon->discount_value,
                    2,
                    '.',
                    ''
                ),
            ];
        }

        // Calculate final payable amount.
        $totalPaise = $subtotalPaise
            + $shippingPaise
            + $taxPaise
            - $discountPaise;

        return response()->json([
            'status' => true,

            'message' => $appliedCoupon
                ? 'Checkout validated and coupon applied successfully.'
                : 'Checkout validated and prices calculated successfully.',

            'data' => [
                'address' => $address,

                'cart_items' => $calculatedItems,

                'coupon' => $appliedCoupon,

                'pricing' => [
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
                ],
            ],
        ]);
    }
}
