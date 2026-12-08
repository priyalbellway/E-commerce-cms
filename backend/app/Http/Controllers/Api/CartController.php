<?php

namespace App\Http\Controllers\Api;


use App\Http\Controllers\Controller;
use App\Models\CartItem;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CartController extends Controller
{


    // Add product to cart
    public function addToCart(Request $request)
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
            'product_variant_id' => 'nullable|exists:product_variants,id',
            'quantity' => 'required|integer|min:1',
        ]);

        return DB::transaction(function () use ($validated, $request) {

            $user = $request->user();

            $product = Product::where('id', $validated['product_id'])
                ->lockForUpdate()
                ->firstOrFail();

            // Check product status
            if (!$product->status) {
                return response()->json([
                    'status' => false,
                    'message' => 'This product is not available.',
                ], 422);
            }

            $variant = null;
            $stock = $product->stock;

            // Check selected variant
            if (!empty($validated['product_variant_id'])) {

                $variant = ProductVariant::where('id', $validated['product_variant_id'])
                    ->where('product_id', $product->id)
                    ->lockForUpdate()
                    ->first();

                if (!$variant) {
                    return response()->json([
                        'status' => false,
                        'message' => 'Selected variant does not belong to this product.',
                    ], 422);
                }

                if (!$variant->status) {
                    return response()->json([
                        'status' => false,
                        'message' => 'This variant is not available.',
                    ], 422);
                }

                $stock = $variant->stock;
            }

            // Find existing cart item
            $cartQuery = CartItem::where('user_id', $user->id)
                ->where('product_id', $product->id);

            if ($variant) {
                $cartQuery->where('product_variant_id', $variant->id);
            } else {
                $cartQuery->whereNull('product_variant_id');
            }

            $cartItem = $cartQuery->lockForUpdate()->first();

            $newQuantity = ($cartItem?->quantity ?? 0)
                + $validated['quantity'];

            // Check available stock
            if ($newQuantity > $stock) {
                return response()->json([
                    'status' => false,
                    'message' => 'Out of Stock',
                ], 422);
            }

            if ($cartItem) {
                $cartItem->update([
                    'quantity' => $newQuantity,
                ]);
            } else {
                $cartItem = CartItem::create([
                    'user_id' => $user->id,
                    'product_id' => $product->id,
                    'product_variant_id' => $variant?->id,
                    'quantity' => $validated['quantity'],
                ]);
            }

            return response()->json([
                'status' => true,
                'message' => 'Product added to cart successfully.',
                 'data' => $cartItem->load([
    'product.images',
    'variant.images',
]),
            ], 201);
        });
    }

    // Get logged-in user's cart
public function getCart(Request $request)
{
    $cartItems = CartItem::where('user_id', $request->user()->id)
         ->with([
    'product.images',
    'variant.images',
])
        ->latest()
        ->get();

    return response()->json([
        'status' => true,
        'message' => 'Cart fetched successfully.',
        'data' => $cartItems,
    ]);
}

// Update cart item quantity
public function updateCart(Request $request, $id)
{
    $validated = $request->validate([
        'quantity' => 'required|integer|min:1',
    ]);

    $cartItem = CartItem::where('id', $id)
        ->where('user_id', $request->user()->id)
        ->with(['product', 'variant'])
        ->firstOrFail();

    // Get available stock
    $stock = $cartItem->variant
        ? $cartItem->variant->stock
        : $cartItem->product->stock;

    // Check product and variant availability
    if (
        !$cartItem->product->status ||
        ($cartItem->variant && !$cartItem->variant->status)
    ) {
        return response()->json([
            'status' => false,
            'message' => 'This product is not available.',
        ], 422);
    }

    // Check stock
    if ($validated['quantity'] > $stock) {
        return response()->json([
            'status' => false,
            'message' => 'Out of Stock',
        ], 422);
    }

    $cartItem->update([
        'quantity' => $validated['quantity'],
    ]);

    return response()->json([
        'status' => true,
        'message' => 'Cart quantity updated successfully.',
         'data' => $cartItem->load([
    'product.images',
    'variant.images',
]),
    ]);
}

// Remove item from cart
public function removeCartItem(Request $request, $id)
{
    $cartItem = CartItem::where('id', $id)
        ->where('user_id', $request->user()->id)
        ->firstOrFail();

    $cartItem->delete();

    return response()->json([
        'status' => true,
        'message' => 'Cart item removed successfully.',
    ]);
}

// Clear all items from logged-in user's cart
public function clearCart(Request $request)
{
    CartItem::where('user_id', $request->user()->id)->delete();

    return response()->json([
        'status' => true,
        'message' => 'Cart cleared successfully.',
    ]);
}

}

