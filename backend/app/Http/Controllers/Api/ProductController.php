<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Subcategory;
use App\Models\SubcategoryGroup;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use App\Models\ProductVariant;
use App\Models\ProductImage;
use Illuminate\Support\Facades\DB;

class ProductController extends Controller
{
    
    // Helper: Generate public image URLs
    private function addImageUrl($product)
    {
        // Legacy single product image
        $product->setAttribute(
            'image_url',
            $product->image
                ? asset('storage/' . $product->image)
                : null
        );

        // Common product images
        if ($product->relationLoaded('images')) {
            $product->images->each(function ($image) {
                $image->setAttribute(
                    'image_url',
                    asset('storage/' . $image->image)
                );
            });
        }

        // Variant-specific images
        if ($product->relationLoaded('variants')) {
            $product->variants->each(function ($variant) {
                if ($variant->relationLoaded('images')) {
                    $variant->images->each(function ($image) {
                        $image->setAttribute(
                            'image_url',
                            asset('storage/' . $image->image)
                        );
                    });
                }
            });
        }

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
            'subcategory',
            'images',
            'variants.images',
        ];
    }


// Relationships for customer website (active data only)
private function publicProductRelations()
{
    return [
        'brand:id,name,slug',
        'category',
        'subcategoryGroup',
        'subcategory',
        'images' => function ($query) {
            $query->where('is_active', true);
        },
        'variants' => function ($query) {
            $query->where('status', true)
                ->with([
                    'images' => function ($imageQuery) {
                        $imageQuery->where('is_active', true);
                    }
                ]);
        },
    ];
}


   
 // Get all products (active and inactive) for customer website
public function index()
{
    $products = Product::with($this->publicProductRelations())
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



// Get active trending products for customer website
public function trending()
{
    $products = Product::with($this->publicProductRelations())
        ->where('status', true)
        ->where('is_trending', true)
        ->latest()
        ->get();

    $products->each(function ($product) {
        $this->addImageUrl($product);
    });

    return response()->json([
        'status' => true,
        'message' => 'Trending products fetched successfully',
        'data' => $products
    ], 200);
}


    

// Get single product (active or inactive) with active images and variants
public function show($id)
{
    $product = Product::with($this->publicProductRelations())
        ->findOrFail($id);

    $this->addImageUrl($product);

    return response()->json([
        'status' => true,
        'message' => 'Product fetched successfully',
        'data' => $product
    ], 200);
}


     
    // ADMIN: Get all products, including inactive images and variants
    public function adminIndex()
    {
        $products = Product::with($this->productRelations())
            ->latest()
            ->get();

        $products->each(function ($product) {
            $this->addImageUrl($product);
        });

        return response()->json([
            'status' => true,
            'message' => 'Admin products fetched successfully',
            'data' => $products
        ], 200);
    }

    // ADMIN: Get single product with all images and variants
    public function adminShow($id)
    {
        $product = Product::with($this->productRelations())
            ->findOrFail($id);

        $this->addImageUrl($product);

        return response()->json([
            'status' => true,
            'message' => 'Admin product fetched successfully',
            'data' => $product
        ], 200);
    }

    

// 3. Create product with multiple images and optional variants
public function store(Request $request)
{
    $validated = $request->validate([
        'brand_id' => 'required|exists:brands,id',
        'category_id' => 'required|exists:categories,id',
        'subcategory_group_id' => 'required|exists:subcategory_groups,id',
        'subcategory_id' => 'required|exists:subcategories,id',

        'name' => 'required|string|max:255',
'color' => 'nullable|string|max:100',
'design' => 'nullable|string|max:100',
'description' => 'nullable|string',

        'mrp' => 'required|numeric|min:0',
        'discount' => 'required|numeric|min:0|max:100',
        'gst_rate' => 'sometimes|required|numeric|min:0|max:100',
        'stock' => 'required|integer|min:0',

        'image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        'images' => 'sometimes|array',
        'images.*' => 'image|mimes:jpg,jpeg,png,webp|max:2048',

        'status' => 'sometimes|boolean',
        'is_trending' => 'sometimes|boolean',

        'variants' => 'sometimes|array',
        'variants.*.sku' => 'required|string|max:255|distinct|unique:product_variants,sku',
        'variants.*.color' => 'nullable|string|max:100',
        'variants.*.design' => 'nullable|string|max:100',
        'variants.*.mrp' => 'required|numeric|min:0',
        'variants.*.discount' => 'required|numeric|min:0|max:100',
        'variants.*.stock' => 'required|integer|min:0',
        'variants.*.status' => 'sometimes|boolean',

        'variants.*.images' => 'sometimes|array',
        'variants.*.images.*' => 'image|mimes:jpg,jpeg,png,webp|max:2048',
    ]);

    $validated['price'] = round(
        $validated['mrp'] -
        ($validated['mrp'] * $validated['discount'] / 100),
        2
    );

    $this->validateProductRelations($validated);

    $uploadedFiles = [];

    try {
        $product = DB::transaction(function () use (
            $request,
            $validated,
            &$uploadedFiles
        ) {
            // Create parent product
            $productData = collect($validated)->except([
                'images',
                'variants'
            ])->toArray();

            if ($request->hasFile('image')) {
                $productData['image'] = $request->file('image')
                    ->store('products', 'public');

                $uploadedFiles[] = $productData['image'];
            }

            $product = Product::create($productData);

            // Save common product images
            if ($request->hasFile('images')) {
                foreach ($request->file('images') as $index => $file) {
                    $path = $file->store('products', 'public');
                    $uploadedFiles[] = $path;

                    $product->images()->create([
                        'image' => $path,
                        'is_primary' => $index === 0,
                        'sort_order' => $index,
                    ]);
                }
            }

            // Save optional variants
            foreach ($validated['variants'] ?? [] as $index => $variantData) {
                $variant = $product->variants()->create([
                    'sku' => $variantData['sku'],
                    'color' => $variantData['color'] ?? null,
                    'design' => $variantData['design'] ?? null,
                    'mrp' => $variantData['mrp'],
                    'discount' => $variantData['discount'],
                    'price' => round(
                        $variantData['mrp'] -
                        ($variantData['mrp'] * $variantData['discount'] / 100),
                        2
                    ),
                    'stock' => $variantData['stock'],
                    'status' => $variantData['status'] ?? true,
                ]);

                // Save variant-specific images
                foreach ($variantData['images'] ?? [] as $imageIndex => $file) {
                    $path = $file->store('products', 'public');
                    $uploadedFiles[] = $path;

                    $variant->images()->create([
                        'product_id' => $product->id,
                        'image' => $path,
                        'is_primary' => $imageIndex === 0,
                        'sort_order' => $imageIndex,
                    ]);
                }
            }

            return $product;
        });
    } catch (\Throwable $e) {
        foreach ($uploadedFiles as $path) {
            Storage::disk('public')->delete($path);
        }

        throw $e;
    }

    $product->load([
        ...$this->productRelations(),
        'variants.images',
        'images'
    ]);

    $this->addImageUrl($product);

    return response()->json([
        'status' => true,
        'message' => 'Product created successfully',
        'data' => $product
    ], 201);
}


     
    // 4. Update product with images and variants
    public function update(Request $request, $id)
    {
        $product = Product::findOrFail($id);

        $validated = $request->validate([
            'brand_id' => 'sometimes|required|exists:brands,id',
            'category_id' => 'sometimes|required|exists:categories,id',
            'subcategory_group_id' => 'sometimes|required|exists:subcategory_groups,id',
            'subcategory_id' => 'sometimes|required|exists:subcategories,id',

             'name' => 'sometimes|required|string|max:255',
'color' => 'sometimes|nullable|string|max:100',
'design' => 'sometimes|nullable|string|max:100',
'description' => 'sometimes|nullable|string',

            'mrp' => 'sometimes|required|numeric|min:0',
            'discount' => 'sometimes|required|numeric|min:0|max:100',
            'gst_rate' => 'sometimes|required|numeric|min:0|max:100',
            'stock' => 'sometimes|required|integer|min:0',
            'status' => 'sometimes|boolean',
            'is_trending' => 'sometimes|boolean',

            'image' => 'sometimes|nullable|image|mimes:jpg,jpeg,png,webp|max:2048',

            'images' => 'sometimes|array',
            'images.*' => 'image|mimes:jpg,jpeg,png,webp|max:2048',

            'variants' => 'sometimes|array',
            'variants.*.id' => 'sometimes|integer',
            'variants.*.sku' => 'required|string|max:255|distinct',
            'variants.*.color' => 'nullable|string|max:100',
            'variants.*.design' => 'nullable|string|max:100',
            'variants.*.mrp' => 'required|numeric|min:0',
            'variants.*.discount' => 'required|numeric|min:0|max:100',
            'variants.*.stock' => 'required|integer|min:0',
            'variants.*.status' => 'sometimes|boolean',
            'variants.*.images' => 'sometimes|array',
            'variants.*.images.*' => 'image|mimes:jpg,jpeg,png,webp|max:2048',

            'delete_variant_ids' => 'sometimes|array',
            'delete_variant_ids.*' => 'integer',

            'delete_variant_image_ids' => 'sometimes|array',
            'delete_variant_image_ids.*' => 'integer',

            'delete_image_ids' => 'sometimes|array',
            'delete_image_ids.*' => 'integer',
            'image_statuses' => 'sometimes|array',
'image_statuses.*' => 'required|boolean',
        ]);

        // Validate category hierarchy if changed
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

        // Calculate parent product selling price
        if (
            array_key_exists('mrp', $validated) ||
            array_key_exists('discount', $validated)
        ) {
            $mrp = $validated['mrp'] ?? $product->mrp;
            $discount = $validated['discount'] ?? $product->discount;

            $validated['price'] = round(
                $mrp - ($mrp * $discount / 100),
                2
            );
        }

        // Data that belongs only to images and variants
        $imageFiles = $request->file('images', []);
        $variantDataList = $validated['variants'] ?? [];
        $deleteVariantImageIds = $validated['delete_variant_image_ids'] ?? [];
        $deleteVariantIds = $validated['delete_variant_ids'] ?? [];
        $deleteImageIds = $validated['delete_image_ids'] ?? [];
         $imageStatuses = $validated['image_statuses'] ?? [];
        unset(
            $validated['images'],
            $validated['variants'],
            $validated['delete_variant_ids'],
            $validated['delete_image_ids'],
            $validated['delete_variant_image_ids'],
            $validated['image_statuses']
        );

        $uploadedFiles = [];
        $filesToDelete = [];
        $newLegacyImage = null;

        try {
            DB::transaction(function () use (
                $request,
                $product,
                $validated,
                $imageFiles,
                $variantDataList,
                $deleteVariantIds,
                $deleteVariantImageIds,
                $deleteImageIds,
                $imageStatuses,
                &$uploadedFiles,
                &$filesToDelete,
                &$newLegacyImage
            ) {
                // Update parent product details
                if ($request->hasFile('image')) {
                    $newLegacyImage = $request->file('image')
                        ->store('products', 'public');

                    $uploadedFiles[] = $newLegacyImage;

                    if ($product->image) {
                        $filesToDelete[] = $product->image;
                    }

                    $validated['image'] = $newLegacyImage;
                }

                $product->update($validated);

                // Update individual common and variant image statuses
foreach ($imageStatuses as $imageId => $isActive) {
    $image = ProductImage::where('product_id', $product->id)
        ->findOrFail($imageId);

    $image->update([
        'is_active' => $isActive,
    ]);
}   

                // Delete selected common or variant images
                foreach ($deleteImageIds as $imageId) {
                    $image = $product->images()
                        ->findOrFail($imageId);

                    $filesToDelete[] = $image->image;
                    $image->delete();
                }

                // Delete selected variants and their images
                foreach ($deleteVariantIds as $variantId) {
                    $variant = $product->variants()
                        ->findOrFail($variantId);

                    foreach ($variant->images as $image) {
                        $filesToDelete[] = $image->image;
                    }

                    $variant->delete();
                }

                // Delete selected individual variant images
foreach ($deleteVariantImageIds as $imageId) {
    $image = ProductImage::where('product_id', $product->id)
        ->whereNotNull('product_variant_id')
        ->findOrFail($imageId);

    $filesToDelete[] = $image->image;
    $image->delete();
}

                // Add new common product images
                foreach ($imageFiles as $file) {
                    $path = $file->store('products', 'public');
                    $uploadedFiles[] = $path;

                    $hasPrimary = $product->images()
                        ->whereNull('product_variant_id')
                        ->where('is_primary', true)
                        ->exists();

                    $product->images()->create([
                        'image' => $path,
                        'is_primary' => !$hasPrimary,
                        'sort_order' => $product->images()->count(),
                    ]);
                }

                // Add or update variants
                foreach ($variantDataList as $variantData) {
                    $variantId = $variantData['id'] ?? null;

                    if ($variantId) {
                        $variant = $product->variants()
                            ->findOrFail($variantId);
                    } else {
                        $variant = null;
                    }

                    // Ensure SKU is unique, except for this variant
                    $skuExists = ProductVariant::where(
                        'sku',
                        $variantData['sku']
                    )
                        ->when($variant, function ($query) use ($variant) {
                            $query->where('id', '!=', $variant->id);
                        })
                        ->exists();

                    if ($skuExists) {
                        throw ValidationException::withMessages([
                            'variants' => 'SKU ' . $variantData['sku'] . ' already exists.'
                        ]);
                    }

                    $variantFields = [
                        'sku' => $variantData['sku'],
                        'color' => $variantData['color'] ?? null,
                        'design' => $variantData['design'] ?? null,
                        'mrp' => $variantData['mrp'],
                        'discount' => $variantData['discount'],
                        'price' => round(
                            $variantData['mrp'] -
                            ($variantData['mrp'] * $variantData['discount'] / 100),
                            2
                        ),
                        'stock' => $variantData['stock'],
                        'status' => $variantData['status'] ?? true,
                    ];

                    if ($variant) {
                        $variant->update($variantFields);
                    } else {
                        $variant = $product->variants()
                            ->create($variantFields);
                    }

                    // Add new images to this variant
                    foreach ($variantData['images'] ?? [] as $file) {
                        $path = $file->store('products', 'public');
                        $uploadedFiles[] = $path;

                        $hasPrimary = $variant->images()
                            ->where('is_primary', true)
                            ->exists();

                        $variant->images()->create([
                            'product_id' => $product->id,
                            'image' => $path,
                            'is_primary' => !$hasPrimary,
                            'sort_order' => $variant->images()->count(),
                        ]);
                    }
                }
            });

        } catch (\Throwable $e) {
            // Remove newly uploaded files if database update fails
            foreach ($uploadedFiles as $path) {
                Storage::disk('public')->delete($path);
            }

            throw $e;
        }

        // Delete old files only after successful database update
        foreach (array_unique($filesToDelete) as $path) {
            Storage::disk('public')->delete($path);
        }

        $product->refresh()->load($this->productRelations());

        $this->addImageUrl($product);

        return response()->json([
            'status' => true,
            'message' => 'Product updated successfully',
            'data' => $product
        ], 200);
    }
     


    
    // 5. Delete product and all related images
    public function destroy($id)
    {
        $product = Product::with([
            'images',
            'variants.images'
        ])->findOrFail($id);

        $filesToDelete = [];

        // Collect legacy product image
        if ($product->image) {
            $filesToDelete[] = $product->image;
        }

        // Collect common product images
        foreach ($product->images as $image) {
            $filesToDelete[] = $image->image;
        }

        // Collect variant-specific images
        foreach ($product->variants as $variant) {
            foreach ($variant->images as $image) {
                $filesToDelete[] = $image->image;
            }
        }

        // Delete database records
        DB::transaction(function () use ($product) {
            $product->delete();
        });

        // Delete physical image files after successful deletion
        foreach (array_unique($filesToDelete) as $path) {
            Storage::disk('public')->delete($path);
        }

        return response()->json([
            'status' => true,
            'message' => 'Product and all related images deleted successfully'
        ], 200);
    }

}
