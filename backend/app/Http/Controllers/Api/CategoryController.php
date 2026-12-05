<?php

namespace App\Http\Controllers\Api;


use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class CategoryController extends Controller
{
    // Add image URL to category
    private function addImageUrl($category)
    {
        $category->setAttribute(
            'image_url',
            $category->image
                ? asset('storage/' . $category->image)
                : null
        );

        return $category;
    }

    // Relationships needed in category responses
    private function categoryRelations()
    {
        return [
            'subcategoryGroups.subcategories'
        ];
    }

    // 1. Get all categories
    public function index()
    {
        $categories = Category::with($this->categoryRelations())
            ->withCount([
                'products',
                'subcategoryGroups'
            ])
            ->latest()
            ->get();

        $categories->each(function ($category) {
            $this->addImageUrl($category);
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
        $category = Category::with($this->categoryRelations())
            ->withCount([
                'products',
                'subcategoryGroups'
            ])
            ->findOrFail($id);

        $this->addImageUrl($category);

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
            'image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        if ($request->hasFile('image')) {
            $validated['image'] = $request->file('image')
                ->store('categories', 'public');
        }

        $category = Category::create($validated);

        $category->load($this->categoryRelations());

        $this->addImageUrl($category);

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
            'name' => [
                'sometimes',
                'required',
                'string',
                'max:255',
                Rule::unique('categories', 'name')->ignore($id),
            ],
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

            // Delete the old image only after successful update
            if ($newImage && $oldImage) {
                Storage::disk('public')->delete($oldImage);
            }
        } catch (\Throwable $e) {
            // Clean up newly uploaded image if update fails
            if ($newImage) {
                Storage::disk('public')->delete($newImage);
            }

            throw $e;
        }

        $category->refresh();
        $category->load($this->categoryRelations());

        $this->addImageUrl($category);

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

        // Prevent deletion if products or groups are assigned
        if (
            $category->products()->exists() ||
            $category->subcategoryGroups()->exists()
        ) {
            return response()->json([
                'status' => false,
                'message' => 'Cannot delete category because subcategory groups or products are assigned to it.'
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
