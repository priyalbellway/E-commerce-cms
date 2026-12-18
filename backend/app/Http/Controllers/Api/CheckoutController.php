<?php

namespace App\Http\Controllers\Api;


use App\Http\Controllers\Controller;
use App\Services\CheckoutPricingService;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;


class CheckoutController extends Controller
{
    /**
     * Validate checkout details, calculate prices
     * and apply a valid coupon.
     */
    public function checkout(
    Request $request,
    CheckoutPricingService $pricingService
) 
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

$itemData['gst_rate'] = (float) $product->gst_rate;

$calculatedItems[] = $itemData;

        }

        // Fetch selected coupon, if any.
$coupon = null;
$appliedCoupon = null;

if (!empty($validated['coupon_id'])) {
    $coupon = \App\Models\Coupon::find($validated['coupon_id']);

    if (!$coupon) {
        throw ValidationException::withMessages([
            'coupon_id' => ['The selected coupon is invalid.'],
        ]);
    }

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

// Prepare pricing input.
$pricingItems = [];

foreach ($calculatedItems as $item) {
    $pricingItems[] = [
        'unit_price' => $item['unit_price'],
        'quantity' => $item['quantity'],
        'gst_rate' => $item['gst_rate'],
    ];
}

// Calculate all checkout charges through shared service.
$pricing = $pricingService->calculate(
    $pricingItems,
    $coupon,
    (int) $user->id
);

// Update cart items with calculated GST and discount.
foreach ($calculatedItems as $index => &$item) {
    $item['tax_amount'] = $pricing['items'][$index]['tax_amount'];
    $item['discount_amount'] = $pricing['items'][$index]['discount_amount'];
    $item['discounted_line_total'] = $pricing['items'][$index]['discounted_line_total'];
}

unset($item);

// Prepare GST breakdown percentage-wise.
$gstBreakdown = [];

foreach ($calculatedItems as $item) {
    $rate = number_format(
        (float) $item['gst_rate'],
        2,
        '.',
        ''
    );

    if (!isset($gstBreakdown[$rate])) {
        $gstBreakdown[$rate] = 0;
    }

    $gstBreakdown[$rate] += (float) $item['tax_amount'];
}

// Format GST breakdown for API response.
$gstBreakdown = collect($gstBreakdown)
    ->map(function ($amount, $rate) {
        return [
            'gst_rate' => $rate,
            'tax_amount' => number_format(
                $amount,
                2,
                '.',
                ''
            ),
        ];
    })
    ->values()
    ->all();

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
            $pricing['subtotal'],
            2,
            '.',
            ''
        ),

        'shipping_charge' => number_format(
            $pricing['shipping_charge'],
            2,
            '.',
            ''
        ),

        'discount' => number_format(
            $pricing['discount'],
            2,
            '.',
            ''
        ),

        'tax_amount' => number_format(
            $pricing['tax_amount'],
            2,
            '.',
            ''
        ),
        'gst_breakdown' => $gstBreakdown,

        'total_amount' => number_format(
            $pricing['total_amount'],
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
