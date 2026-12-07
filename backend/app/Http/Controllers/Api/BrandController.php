<?php

namespace App\Http\Controllers\Api;



use App\Http\Controllers\Controller;
use App\Models\Brand;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class BrandController extends Controller
{
    // Add logo and banner URLs
    private function addImageUrls($brand)
    {
        $brand->setAttribute(
            'logo_url',
            $brand->logo
                ? asset('storage/' . $brand->logo)
                : null
        );

        $brand->setAttribute(
            'banner_image_url',
            $brand->banner_image
                ? asset('storage/' . $brand->banner_image)
                : null
        );

        return $brand;
    }

    // Get active brands for homepage banner slider
public function activeBrands()
{
    $brands = Brand::where('status', true)
        ->whereNotNull('banner_image')
        ->whereNotNull('banner_title')
        ->whereNotNull('banner_description')
        ->latest()
        ->get();

    $brands->each(function ($brand) {
        $this->addImageUrls($brand);
    });

    return response()->json([
        'status' => true,
        'message' => 'Active brands fetched successfully',
        'data' => $brands
    ], 200);
}

    // 1. Get all brands
    public function index()
    {
        $brands = Brand::withCount('products')
            ->latest()
            ->get();

        $brands->each(function ($brand) {
            $this->addImageUrls($brand);
        });

        return response()->json([
            'status' => true,
            'message' => 'Brands fetched successfully',
            'data' => $brands
        ], 200);
    }

    // 2. Get a single brand
    public function show($id)
    {
        $brand = Brand::withCount('products')
            ->findOrFail($id);

        $this->addImageUrls($brand);

        return response()->json([
            'status' => true,
            'message' => 'Brand fetched successfully',
            'data' => $brand
        ], 200);
    }

    // 3. Create brand
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:brands,name',
            'description' => 'nullable|string',

            'logo' => 'required|image|mimes:jpeg,png,jpg,webp|max:2048',

            'banner_image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
            'banner_title' => 'nullable|string|max:255',
            'banner_description' => 'nullable|string',

            'status' => 'sometimes|boolean',
        ]);

        $logoPath = $request->file('logo')
            ->store('brands', 'public');

        $bannerPath = null;

        if ($request->hasFile('banner_image')) {
            $bannerPath = $request->file('banner_image')
                ->store('brand-banners', 'public');
        }

        try {
            $brand = Brand::create([
                'name' => $validated['name'],
                'slug' => Str::slug($validated['name']),
                'description' => $validated['description'] ?? null,
                'logo' => $logoPath,

                'banner_image' => $bannerPath,
                'banner_title' => $validated['banner_title'] ?? null,
                'banner_description' => $validated['banner_description'] ?? null,

                'status' => $validated['status'] ?? true,
            ]);
        } catch (\Throwable $e) {
            Storage::disk('public')->delete($logoPath);

            if ($bannerPath) {
                Storage::disk('public')->delete($bannerPath);
            }

            throw $e;
        }

        $brand->loadCount('products');

        $this->addImageUrls($brand);

        return response()->json([
            'status' => true,
            'message' => 'Brand created successfully',
            'data' => $brand
        ], 201);
    }

    // 4. Update brand
    public function update(Request $request, $id)
    {
        $brand = Brand::findOrFail($id);

        $validated = $request->validate([
            'name' => [
                'sometimes',
                'required',
                'string',
                'max:255',
                Rule::unique('brands', 'name')->ignore($brand->id),
            ],

            'description' => 'sometimes|nullable|string',

            'logo' => 'sometimes|nullable|image|mimes:jpeg,png,jpg,webp|max:2048',

            'banner_image' => 'sometimes|nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
            'banner_title' => 'sometimes|nullable|string|max:255',
            'banner_description' => 'sometimes|nullable|string',

            'status' => 'sometimes|boolean',
        ]);

        $oldLogo = $brand->logo;
        $oldBanner = $brand->banner_image;

        $newLogo = null;
        $newBanner = null;

        if (isset($validated['name'])) {
            $validated['slug'] = Str::slug($validated['name']);
        }

        if ($request->hasFile('logo')) {
            $newLogo = $request->file('logo')
                ->store('brands', 'public');

            $validated['logo'] = $newLogo;
        }

        if ($request->hasFile('banner_image')) {
            $newBanner = $request->file('banner_image')
                ->store('brand-banners', 'public');

            $validated['banner_image'] = $newBanner;
        }

        try {
            $brand->update($validated);

            // Delete old images after successful update
            if ($newLogo && $oldLogo) {
                Storage::disk('public')->delete($oldLogo);
            }

            if ($newBanner && $oldBanner) {
                Storage::disk('public')->delete($oldBanner);
            }
        } catch (\Throwable $e) {
            // Clean up new files if update fails
            if ($newLogo) {
                Storage::disk('public')->delete($newLogo);
            }

            if ($newBanner) {
                Storage::disk('public')->delete($newBanner);
            }

            throw $e;
        }

        $brand->refresh();
        $brand->loadCount('products');

        $this->addImageUrls($brand);

        return response()->json([
            'status' => true,
            'message' => 'Brand updated successfully',
            'data' => $brand
        ], 200);
    }

    // 5. Delete brand
    public function destroy($id)
    {
        $brand = Brand::findOrFail($id);

        // Prevent deleting brands assigned to products
        if ($brand->products()->exists()) {
            return response()->json([
                'status' => false,
                'message' => 'Cannot delete this brand because products are assigned to it.'
            ], 422);
        }

        $logo = $brand->logo;
        $banner = $brand->banner_image;

        $brand->delete();

        if ($logo) {
            Storage::disk('public')->delete($logo);
        }

        if ($banner) {
            Storage::disk('public')->delete($banner);
        }

        return response()->json([
            'status' => true,
            'message' => 'Brand deleted successfully'
        ], 200);
    }
}
