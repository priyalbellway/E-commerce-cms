<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Wishlist;
use Illuminate\Support\Facades\Auth;

class WishlistController extends Controller
{
    // Get logged-in customer's wishlist
    public function index()
    {
        $wishlists = Wishlist::with([
            'product.brand',
            'product.category',
            'product.images',
            'product.variants.images',
        ])
            ->where('user_id', Auth::id())
            ->latest()
            ->get();

        return response()->json([
            'status' => true,
            'message' => 'Wishlist fetched successfully.',
            'data' => $wishlists,
        ]);
    }

    // Add product to wishlist
    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_id' => [
                'required',
                'integer',
                'exists:products,id',
            ],
        ]);

        $wishlist = Wishlist::firstOrCreate([
            'user_id' => Auth::id(),
            'product_id' => $validated['product_id'],
        ]);

        return response()->json([
            'status' => true,
            'message' => $wishlist->wasRecentlyCreated
                ? 'Product added to wishlist successfully.'
                : 'Product is already in your wishlist.',
            'data' => $wishlist,
        ], $wishlist->wasRecentlyCreated ? 201 : 200);
    }

    // Remove product from wishlist
    public function destroy($id)
    {
        $wishlist = Wishlist::where('user_id', Auth::id())
            ->where('id', $id)
            ->first();

        if (!$wishlist) {
            return response()->json([
                'status' => false,
                'message' => 'Wishlist item not found.',
            ], 404);
        }

        $wishlist->delete();

        return response()->json([
            'status' => true,
            'message' => 'Product removed from wishlist successfully.',
        ]);
    }

    // Get wishlist count
    public function count()
    {
        $count = Wishlist::where('user_id', Auth::id())->count();

        return response()->json([
            'status' => true,
            'count' => $count,
        ]);
    }
}

