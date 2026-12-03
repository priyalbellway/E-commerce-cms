<?php

namespace App\Http\Controllers\Api;



use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class CategoryController extends Controller
{
    // 1. Get all categories
    public function index()
    {
        $categories = Category::withCount('products')
            ->latest()
            ->get();

        $categories->each(function ($category) {
            $category->setAttribute(
                'image_url',
                $category->image
                    ? asset('storage/' . $category->image)
                    : null
            );
        });

        return response()->json([
            'status' => true,
            'message' => 'Categories fetched successfully',
            'data' => $categories
        ], 200);
    }

    // 2. Get single category
    public function show($id)
    {
        $category = Category::withCount('products')
            ->findOrFail($id);

        $category->setAttribute(
            'image_url',
            $category->image
                ? asset('storage/' . $category->image)
                : null
        );

        return response()->json([
            'status' => true,
            'message' => 'Category fetched successfully',
            'data' => $category
        ], 200);
    }

    // 3. Create category
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:categories,name',
            'description' => 'nullable|string',
            'image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        if ($request->hasFile('image')) {
            $validated['image'] = $request->file('image')
                ->store('categories', 'public');
        }

        $category = Category::create($validated);

        $category->setAttribute(
            'image_url',
            $category->image
                ? asset('storage/' . $category->image)
                : null
        );

        return response()->json([
            'status' => true,
            'message' => 'Category created successfully',
            'data' => $category
        ], 201);
    }

    // 4. Update category
    public function update(Request $request, $id)
    {
        $category = Category::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255|unique:categories,name,' . $id,
            'description' => 'sometimes|nullable|string',
            'image' => 'sometimes|nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        $oldImage = $category->image;
        $newImage = null;

        if ($request->hasFile('image')) {
            $newImage = $request->file('image')
                ->store('categories', 'public');

            $validated['image'] = $newImage;
        }

        try {
            $category->update($validated);

            // Delete old image only after successful update
            if ($newImage && $oldImage) {
                Storage::disk('public')->delete($oldImage);
            }
        } catch (\Throwable $e) {
            if ($newImage) {
                Storage::disk('public')->delete($newImage);
            }

            throw $e;
        }

        $category->refresh();

        $category->setAttribute(
            'image_url',
            $category->image
                ? asset('storage/' . $category->image)
                : null
        );

        return response()->json([
            'status' => true,
            'message' => 'Category updated successfully',
            'data' => $category
        ], 200);
    }

    // 5. Delete category
    public function destroy($id)
    {
        $category = Category::findOrFail($id);

        // Prevent deleting categories that contain products
        if ($category->products()->exists()) {
            return response()->json([
                'status' => false,
                'message' => 'Cannot delete category because products are assigned to it.'
            ], 422);
        }

        $image = $category->image;

        $category->delete();

        if ($image) {
            Storage::disk('public')->delete($image);
        }

        return response()->json([
            'status' => true,
            'message' => 'Category deleted successfully'
        ], 200);
    }
}
