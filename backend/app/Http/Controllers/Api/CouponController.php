<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Coupon;
use App\Models\CouponUsage;
use App\Models\CartItem;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CouponController extends Controller
{
    // 1. Get all coupons
    public function index()
    {
        $coupons = Coupon::withCount('usages')
            ->latest()
            ->get();

        return response()->json([
            'status' => true,
            'message' => 'Coupons fetched successfully',
            'data' => $coupons
        ], 200);
    }


    // Get all coupons for logged-in customer
    public function customerCoupons(Request $request)
    {
        $user = $request->user();

        $coupons = Coupon::with([
            'usages' => function ($query) use ($user) {
                $query->where('user_id', $user->id);
            }
        ])->latest()->get();

        $coupons->each(function ($coupon) {
            $usedCount = $coupon->usages->first()?->usage_count ?? 0;
            $usageLimit = $coupon->usage_limit_per_user;

            $status = 'available';

            if (!$coupon->is_active) {
                $status = 'inactive';
            } elseif (
                $coupon->start_date &&
                $coupon->start_date->isFuture()
            ) {
                $status = 'upcoming';
            } elseif (
                $coupon->expiry_date &&
                $coupon->expiry_date->isPast()
            ) {
                $status = 'expired';
            } elseif ($usedCount >= $usageLimit) {
                $status = 'limit_reached';
            }

            $coupon->setAttribute('used_count', $usedCount);
            $coupon->setAttribute(
                'remaining_uses',
                max(0, $usageLimit - $usedCount)
            );
            $coupon->setAttribute('customer_status', $status);

            $coupon->unsetRelation('usages');
        });

        return response()->json([
            'status' => true,
            'message' => 'Customer coupons fetched successfully',
            'data' => $coupons
        ], 200);
    }


    // Apply coupon to logged-in customer's cart
public function applyCoupon(Request $request)
{
    $validated = $request->validate([
        'coupon_id' => 'required|integer|exists:coupons,id',
    ]);

    $user = $request->user();

    // Find coupon
    $coupon = Coupon::findOrFail($validated['coupon_id']);

    // Check coupon active status
    if (!$coupon->is_active) {
        return response()->json([
            'status' => false,
            'message' => 'This coupon is inactive.',
        ], 422);
    }

    // Check start date
    if ($coupon->start_date && now()->lt($coupon->start_date)) {
        return response()->json([
            'status' => false,
            'message' => 'This coupon is not available yet.',
        ], 422);
    }

    // Check expiry date
    if ($coupon->expiry_date && now()->gt($coupon->expiry_date)) {
        return response()->json([
            'status' => false,
            'message' => 'This coupon has expired.',
        ], 422);
    }

    // Check customer's usage
    $usedCount = CouponUsage::where('coupon_id', $coupon->id)
        ->where('user_id', $user->id)
        ->value('usage_count') ?? 0;

    if ($usedCount >= $coupon->usage_limit_per_user) {
        return response()->json([
            'status' => false,
            'message' => 'You have reached the usage limit for this coupon.',
        ], 422);
    }

    // Fetch customer's cart
    $cartItems = CartItem::where('user_id', $user->id)
        ->with(['product', 'variant'])
        ->get();

    if ($cartItems->isEmpty()) {
        return response()->json([
            'status' => false,
            'message' => 'Your cart is empty.',
        ], 422);
    }

    // Calculate cart subtotal using database prices
    $subtotal = 0;

    foreach ($cartItems as $item) {

        $product = $item->product;
        $variant = $item->variant;

        if (!$product || !$product->status) {
            return response()->json([
                'status' => false,
                'message' => 'A product in your cart is not available.',
            ], 422);
        }

        if ($variant && !$variant->status) {
            return response()->json([
                'status' => false,
                'message' => 'A product variant in your cart is not available.',
            ], 422);
        }

        $price = $variant
            ? $variant->price
            : $product->price;

        $subtotal += (float) $price * $item->quantity;
    }

    // Check minimum order amount
    if ($subtotal < $coupon->minimum_order_amount) {
        return response()->json([
            'status' => false,
            'message' => 'Minimum order amount for this coupon is ₹'
                . number_format((float) $coupon->minimum_order_amount, 2),
            'minimum_order_amount' => (float) $coupon->minimum_order_amount,
            'cart_subtotal' => round($subtotal, 2),
        ], 422);
    }

    // Calculate discount
    if ($coupon->discount_type === 'percentage') {
        $discount = $subtotal * ((float) $coupon->discount_value / 100);
    } else {
        $discount = (float) $coupon->discount_value;
    }

    // Apply maximum discount limit if configured
    if ($coupon->maximum_discount !== null) {
        $discount = min($discount, (float) $coupon->maximum_discount);
    }

    // Discount cannot exceed cart subtotal
    $discount = min($discount, $subtotal);

    $discount = round($discount, 2);
    $finalTotal = round($subtotal - $discount, 2);

    return response()->json([
        'status' => true,
        'message' => 'Coupon applied successfully.',
        'data' => [
            'coupon' => [
                'id' => $coupon->id,
                'code' => $coupon->code,
                'discount_type' => $coupon->discount_type,
                'discount_value' => (float) $coupon->discount_value,
            ],
            'subtotal' => round($subtotal, 2),
            'discount' => $discount,
            'final_total' => $finalTotal,
            'used_count' => $usedCount,
            'remaining_uses' => max(
                0,
                $coupon->usage_limit_per_user - $usedCount
            ),
        ],
    ], 200);
}

    // 2. Get a single coupon
    public function show($id)
    {
        $coupon = Coupon::with('usages.user:id,name,email')
            ->findOrFail($id);

        return response()->json([
            'status' => true,
            'message' => 'Coupon fetched successfully',
            'data' => $coupon
        ], 200);
    }

    // 3. Create coupon
    public function store(Request $request)
    {
        $request->merge([
            'code' => strtoupper(trim($request->code ?? '')),
        ]);

        $validated = $request->validate([
            'code' => 'required|string|max:50|unique:coupons,code',
            'discount_type' => 'required|in:fixed,percentage',
            'discount_value' => [
                'required',
                'numeric',
                'gt:0',
                $request->discount_type === 'percentage' ? 'max:100' : 'max:99999999',
            ],
            'minimum_order_amount' => 'sometimes|numeric|min:0',
            'maximum_discount' => 'nullable|numeric|gt:0',
            'usage_limit_per_user' => 'sometimes|integer|min:1',
            'start_date' => 'nullable|date',
            'expiry_date' => 'nullable|date|after:start_date',
            'is_active' => 'sometimes|boolean',
        ]);

        $coupon = Coupon::create($validated);

        return response()->json([
            'status' => true,
            'message' => 'Coupon created successfully',
            'data' => $coupon
        ], 201);
    }

    // 4. Update coupon
    public function update(Request $request, $id)
    {
        $coupon = Coupon::findOrFail($id);

        $request->merge([
            'code' => strtoupper(trim($request->code ?? $coupon->code)),
        ]);

        $validated = $request->validate([
            'code' => [
                'sometimes',
                'required',
                'string',
                'max:50',
                Rule::unique('coupons', 'code')->ignore($coupon->id),
            ],
            'discount_type' => 'sometimes|required|in:fixed,percentage',
            'discount_value' => [
                'sometimes',
                'required',
                'numeric',
                'gt:0',
                ($request->input('discount_type', $coupon->discount_type) === 'percentage')
                    ? 'max:100'
                    : 'max:99999999',
            ],
            'minimum_order_amount' => 'sometimes|numeric|min:0',
            'maximum_discount' => 'sometimes|nullable|numeric|gt:0',
            'usage_limit_per_user' => 'sometimes|integer|min:1',
            'start_date' => 'sometimes|nullable|date',
            'expiry_date' => 'sometimes|nullable|date|after:start_date',
            'is_active' => 'sometimes|boolean',
        ]);

        $coupon->update($validated);

        return response()->json([
            'status' => true,
            'message' => 'Coupon updated successfully',
            'data' => $coupon->fresh()
        ], 200);
    }

    // 5. Delete coupon
    public function destroy($id)
    {
        $coupon = Coupon::findOrFail($id);

        $coupon->delete();

        return response()->json([
            'status' => true,
            'message' => 'Coupon deleted successfully'
        ], 200);
    }
}

