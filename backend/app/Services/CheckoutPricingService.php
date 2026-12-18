<?php

namespace App\Services;



use App\Models\CheckoutSetting;
use App\Models\Coupon;
use App\Models\CouponUsage;
use Illuminate\Validation\ValidationException;

class CheckoutPricingService
{
    public function calculate(
        array $items,
        ?Coupon $coupon,
        int $userId
    ): array {
        $subtotalPaise = 0;
        $preparedItems = [];

        // STEP 1: Calculate product subtotal
        foreach ($items as $item) {
            $unitPricePaise = (int) round(
                (float) $item['unit_price'] * 100
            );

            $quantity = (int) $item['quantity'];

            $lineTotalPaise = $unitPricePaise * $quantity;

            $subtotalPaise += $lineTotalPaise;

            $preparedItems[] = array_merge($item, [
                'line_total_paise' => $lineTotalPaise,
                'gst_rate' => (float) ($item['gst_rate'] ?? 0),
            ]);
        }

        // STEP 2: Calculate coupon discount
        $discountPaise = 0;

        if ($coupon) {
            $now = now();

            if (!$coupon->is_active) {
                throw ValidationException::withMessages([
                    'coupon_id' => 'This coupon is inactive.',
                ]);
            }

            if ($coupon->start_date && $now->lt($coupon->start_date)) {
                throw ValidationException::withMessages([
                    'coupon_id' => 'This coupon is not active yet.',
                ]);
            }

            if ($coupon->expiry_date && $now->gt($coupon->expiry_date)) {
                throw ValidationException::withMessages([
                    'coupon_id' => 'This coupon has expired.',
                ]);
            }

            if (
                $subtotalPaise < (int) round(
                    (float) $coupon->minimum_order_amount * 100
                )
            ) {
                throw ValidationException::withMessages([
                    'coupon_id' => 'Minimum order amount not reached.',
                ]);
            }

            // Null means unlimited usage
            if ($coupon->usage_limit_per_user !== null) {
                $usageCount = CouponUsage::where('coupon_id', $coupon->id)
                    ->where('user_id', $userId)
                    ->value('usage_count') ?? 0;

                if ($usageCount >= $coupon->usage_limit_per_user) {
                    throw ValidationException::withMessages([
                        'coupon_id' => 'You have reached the usage limit for this coupon.',
                    ]);
                }
            }

            if ($coupon->discount_type === 'percentage') {
                $discountPaise = (int) round(
                    $subtotalPaise * (float) $coupon->discount_value / 100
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

            // Discount cannot exceed subtotal
            $discountPaise = min(
                $discountPaise,
                $subtotalPaise
            );
        }

        // STEP 3: Allocate discount proportionally and calculate GST
        $taxPaise = 0;
        $itemCount = count($preparedItems);

        $itemDiscounts = array_fill(0, $itemCount, 0);
        $remainders = [];

        $allocatedDiscountPaise = 0;

        // Calculate each item's proportional discount using integer division
        foreach ($preparedItems as $index => $item) {
            if ($subtotalPaise > 0 && $discountPaise > 0) {
                $numerator = $discountPaise * $item['line_total_paise'];

                $itemDiscountPaise = intdiv(
                    $numerator,
                    $subtotalPaise
                );

                $remainders[$index] = $numerator % $subtotalPaise;
            } else {
                $itemDiscountPaise = 0;
                $remainders[$index] = 0;
            }

            $itemDiscounts[$index] = $itemDiscountPaise;

            $allocatedDiscountPaise += $itemDiscountPaise;
        }

        // Distribute remaining paise to items with the largest remainders
        arsort($remainders);

        $remainingDiscountPaise = (
            $discountPaise - $allocatedDiscountPaise
        );

        foreach (array_keys($remainders) as $index) {
            if ($remainingDiscountPaise <= 0) {
                break;
            }

            if (
                $itemDiscounts[$index] <
                $preparedItems[$index]['line_total_paise']
            ) {
                $itemDiscounts[$index]++;
                $remainingDiscountPaise--;
            }
        }

        // Calculate GST after allocating product-wise discounts
        foreach ($preparedItems as $index => &$item) {
            $itemDiscountPaise = $itemDiscounts[$index];

            $discountedLinePaise = max(
                0,
                $item['line_total_paise'] - $itemDiscountPaise
            );

            $itemTaxPaise = (int) round(
                $discountedLinePaise * $item['gst_rate'] / 100
            );

            $taxPaise += $itemTaxPaise;

            $item['tax_amount'] = number_format(
                $itemTaxPaise / 100,
                2,
                '.',
                ''
            );

            $item['discount_amount'] = number_format(
                $itemDiscountPaise / 100,
                2,
                '.',
                ''
            );

            $item['discounted_line_total'] = number_format(
                $discountedLinePaise / 100,
                2,
                '.',
                ''
            );

            unset($item['line_total_paise']);
        }

        unset($item);

        // STEP 4: Get admin-configured shipping charge
        $settings = CheckoutSetting::firstOrCreate(
            ['id' => 1],
            ['shipping_charge' => 0]
        );

        $shippingPaise = (int) round(
            (float) $settings->shipping_charge * 100
        );

        // STEP 5: Calculate final amount
        // GST applies to products only, not shipping.
        $totalPaise = max(
            0,
            $subtotalPaise
            - $discountPaise
            + $taxPaise
            + $shippingPaise
        );

        return [
            'items' => $preparedItems,
            'subtotal' => $subtotalPaise / 100,
            'discount' => $discountPaise / 100,
            'tax_amount' => $taxPaise / 100,
            'shipping_charge' => $shippingPaise / 100,
            'total_amount' => $totalPaise / 100,
        ];
    }
}
