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
    // Add logo URL to brand
    private function addLogoUrl($brand)
    {
        $brand->setAttribute(
            'logo_url',
            $brand->logo
                ? asset('storage/' . $brand->logo)
                : null
        );

        return $brand;
    }

    // 1. Get all brands
    public function index()
    {
        $brands = Brand::withCount('products')
            ->latest()
            ->get();

        $brands->each(function ($brand) {
            $this->addLogoUrl($brand);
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

        $this->addLogoUrl($brand);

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
            'status' => 'sometimes|boolean',
        ]);

        $logoPath = $request->file('logo')
            ->store('brands', 'public');

        $brand = Brand::create([
            'name' => $validated['name'],
            'slug' => Str::slug($validated['name']),
            'description' => $validated['description'] ?? null,
            'logo' => $logoPath,
            'status' => $validated['status'] ?? true,
        ]);

        $brand->loadCount('products');

        $this->addLogoUrl($brand);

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
            'status' => 'sometimes|boolean',
        ]);

        $oldLogo = $brand->logo;
        $newLogo = null;

        if (isset($validated['name'])) {
            $validated['slug'] = Str::slug($validated['name']);
        }

        if ($request->hasFile('logo')) {
            $newLogo = $request->file('logo')
                ->store('brands', 'public');

            $validated['logo'] = $newLogo;
        }

        try {
            $brand->update($validated);

            // Delete old logo only after successful update
            if ($newLogo && $oldLogo) {
                Storage::disk('public')->delete($oldLogo);
            }
        } catch (\Throwable $e) {
            // Delete newly uploaded logo if update fails
            if ($newLogo) {
                Storage::disk('public')->delete($newLogo);
            }

            throw $e;
        }

        $brand->refresh();
        $brand->loadCount('products');

        $this->addLogoUrl($brand);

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

        // Prevent deleting a brand assigned to products
        if ($brand->products()->exists()) {
            return response()->json([
                'status' => false,
                'message' => 'Cannot delete this brand because products are assigned to it.'
            ], 422);
        }

        $logo = $brand->logo;

        $brand->delete();

        if ($logo) {
            Storage::disk('public')->delete($logo);
        }

        return response()->json([
            'status' => true,
            'message' => 'Brand deleted successfully'
        ], 200);
    }
}
