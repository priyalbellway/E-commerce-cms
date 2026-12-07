<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Subcategory;
use App\Models\SubcategoryGroup;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class ProductController extends Controller
{
    // Helper: Generate public image URL
    private function addImageUrl($product)
    {
        $product->setAttribute(
            'image_url',
            $product->image
                ? asset('storage/' . $product->image)
                : null
        );

        return $product;
    }

    // Validate Category → Group → Subcategory hierarchy
    private function validateProductRelations($data)
    {
        $group = SubcategoryGroup::where(
            'id',
            $data['subcategory_group_id']
        )
            ->where('category_id', $data['category_id'])
            ->exists();

        if (!$group) {
            throw ValidationException::withMessages([
                'subcategory_group_id' =>
                    'Selected group does not belong to the selected category.'
            ]);
        }

        $subcategory = Subcategory::where(
            'id',
            $data['subcategory_id']
        )
            ->where(
                'subcategory_group_id',
                $data['subcategory_group_id']
            )
            ->exists();

        if (!$subcategory) {
            throw ValidationException::withMessages([
                'subcategory_id' =>
                    'Selected subcategory does not belong to the selected group.'
            ]);
        }
    }

    // Common relationships
    private function productRelations()
    {
        return [
            'brand:id,name,slug',
            'category',
            'subcategoryGroup',
            'subcategory'
        ];
    }

    // 1. Get all products
    public function index()
    {
        $products = Product::with($this->productRelations())
            ->latest()
            ->get();

        $products->each(function ($product) {
            $this->addImageUrl($product);
        });

        return response()->json([
            'status' => true,
            'message' => 'Products fetched successfully',
            'data' => $products
        ], 200);
    }

    // 2. Get single product
    public function show($id)
    {
        $product = Product::with($this->productRelations())
            ->findOrFail($id);

        $this->addImageUrl($product);

        return response()->json([
            'status' => true,
            'message' => 'Product fetched successfully',
            'data' => $product
        ], 200);
    }

    // 3. Create product
    public function store(Request $request)
    {
        $validated = $request->validate([
    'brand_id' => 'required|exists:brands,id',
    'category_id' => 'required|exists:categories,id',
    'subcategory_group_id' => 'required|exists:subcategory_groups,id',
    'subcategory_id' => 'required|exists:subcategories,id',

    'name' => 'required|string|max:255',
    'description' => 'nullable|string',

    'mrp' => 'required|numeric|min:0',
    'discount' => 'required|numeric|min:0|max:100',
    'price' => 'required|numeric|min:0',

    'stock' => 'required|integer|min:0',
    'image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
    'status' => 'sometimes|boolean',
]);

          $validated['price'] = round(
    $validated['mrp'] -
    ($validated['mrp'] * $validated['discount'] / 100),
    2
);

        // Brand is independent; validate only the category hierarchy
        $this->validateProductRelations($validated);

        if ($request->hasFile('image')) {
            $validated['image'] = $request->file('image')
                ->store('products', 'public');
        }

        $product = Product::create($validated);

        $product->load($this->productRelations());

        $this->addImageUrl($product);

        return response()->json([
            'status' => true,
            'message' => 'Product created successfully',
            'data' => $product
        ], 201);
    }

    // 4. Update product
    public function update(Request $request, $id)
    {
        $product = Product::findOrFail($id);

        $validated = $request->validate([
            'brand_id' => 'sometimes|required|exists:brands,id',
            'category_id' => 'sometimes|required|exists:categories,id',
            'subcategory_group_id' => 'sometimes|required|exists:subcategory_groups,id',
            'subcategory_id' => 'sometimes|required|exists:subcategories,id',

            'name' => 'sometimes|required|string|max:255',
            'description' => 'sometimes|nullable|string',
            'price' => 'sometimes|required|numeric|min:0',
            'stock' => 'sometimes|required|integer|min:0',
            'image' => 'sometimes|nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'status' => 'sometimes|boolean',
            'mrp' => 'sometimes|required|numeric|min:0',
            'discount' => 'sometimes|required|numeric|min:0|max:100',
            'price' => 'sometimes|required|numeric|min:0',
        ]);

        $mrp = $validated['mrp'] ?? $product->mrp;
$discount = $validated['discount'] ?? $product->discount;

if (
    array_key_exists('mrp', $validated) ||
    array_key_exists('discount', $validated)
) {
    $validated['price'] = round(
        $mrp - ($mrp * $discount / 100),
        2
    );
}

        // If taxonomy is changed, all three selections must be supplied.
        $taxonomyFields = [
            'category_id',
            'subcategory_group_id',
            'subcategory_id'
        ];

        $taxonomyChanged = collect($taxonomyFields)
            ->contains(fn ($field) => array_key_exists($field, $validated));

        if ($taxonomyChanged) {
            foreach ($taxonomyFields as $field) {
                if (!isset($validated[$field])) {
                    throw ValidationException::withMessages([
                        $field => 'Category, Subcategory Group and Subcategory must all be selected.'
                    ]);
                }
            }

            $this->validateProductRelations($validated);
        }

        $oldImage = $product->image;
        $newImage = null;

        if ($request->hasFile('image')) {
            $newImage = $request->file('image')
                ->store('products', 'public');

            $validated['image'] = $newImage;
        }

        try {
            $product->update($validated);

            if ($newImage && $oldImage) {
                Storage::disk('public')->delete($oldImage);
            }
        } catch (\Throwable $e) {
            if ($newImage) {
                Storage::disk('public')->delete($newImage);
            }

            throw $e;
        }

        $product->refresh()->load($this->productRelations());

        $this->addImageUrl($product);

        return response()->json([
            'status' => true,
            'message' => 'Product updated successfully',
            'data' => $product
        ], 200);
    }

    // 5. Delete product
    public function destroy($id)
    {
        $product = Product::findOrFail($id);

        $image = $product->image;

        $product->delete();

        if ($image) {
            Storage::disk('public')->delete($image);
        }

        return response()->json([
            'status' => true,
            'message' => 'Product deleted successfully'
        ], 200);
    }
}
