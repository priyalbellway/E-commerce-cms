<?php

namespace App\Http\Controllers\Api;



use App\Http\Controllers\Controller;
use App\Models\SubcategoryGroup;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Str;

class SubcategoryGroupController extends Controller
{
    // 1. Get all subcategory groups
    public function index()
    {
        $groups = SubcategoryGroup::with('category:id,name')
            ->withCount(['subcategories', 'products'])
            ->latest()
            ->get();

        return response()->json([
            'status' => true,
            'message' => 'Subcategory groups fetched successfully',
            'data' => $groups
        ], 200);
    }

    // 2. Get a single subcategory group
    public function show($id)
    {
        $group = SubcategoryGroup::with([
            'category:id,name',
            'subcategories'
        ])
            ->withCount(['subcategories', 'products'])
            ->findOrFail($id);

        return response()->json([
            'status' => true,
            'message' => 'Subcategory group fetched successfully',
            'data' => $group
        ], 200);
    }

    // 3. Create subcategory group
    public function store(Request $request)
    {
        $validated = $request->validate([
            'category_id' => 'required|exists:categories,id',
            'name' => 'required|string|max:255',
            'status' => 'sometimes|boolean',
        ]);

        $validated['slug'] = Str::slug($validated['name']);

        // Check duplicate slug within the selected category
        $exists = SubcategoryGroup::where(
            'category_id',
            $validated['category_id']
        )
            ->where('slug', $validated['slug'])
            ->exists();

        if ($exists) {
            throw ValidationException::withMessages([
                'name' => 'This group name already exists in this category.'
            ]);
        }

        $group = SubcategoryGroup::create($validated);

        $group->load('category:id,name');

        return response()->json([
            'status' => true,
            'message' => 'Subcategory group created successfully',
            'data' => $group
        ], 201);
    }

    // 4. Update subcategory group
    public function update(Request $request, $id)
    {
        $group = SubcategoryGroup::findOrFail($id);

        $validated = $request->validate([
            'category_id' => 'sometimes|required|exists:categories,id',
            'name' => 'sometimes|required|string|max:255',
            'status' => 'sometimes|boolean',
        ]);

        $newCategoryId = $validated['category_id'] ?? $group->category_id;

        // Prevent changing the parent category if the group
        // already contains products or subcategories
        if (
            $newCategoryId != $group->category_id &&
            (
                $group->subcategories()->exists() ||
                $group->products()->exists()
            )
        ) {
            return response()->json([
                'status' => false,
                'message' => 'Cannot change the category because this group already contains subcategories or products.'
            ], 422);
        }

        // Generate the slug from the updated name
        if (isset($validated['name'])) {
            $validated['slug'] = Str::slug($validated['name']);
        }

        $slugToCheck = $validated['slug'] ?? $group->slug;

        // Check duplicate slug within the selected category,
        // excluding the current group
        $exists = SubcategoryGroup::where(
            'category_id',
            $newCategoryId
        )
            ->where('slug', $slugToCheck)
            ->where('id', '!=', $group->id)
            ->exists();

        if ($exists) {
            throw ValidationException::withMessages([
                'name' => 'This group name already exists in this category.'
            ]);
        }

        $group->update($validated);

        $group->load('category:id,name');

        return response()->json([
            'status' => true,
            'message' => 'Subcategory group updated successfully',
            'data' => $group
        ], 200);
    }

    // 5. Delete subcategory group
    public function destroy($id)
    {
        $group = SubcategoryGroup::findOrFail($id);

        // Do not delete a group that is being used
        if (
            $group->subcategories()->exists() ||
            $group->products()->exists()
        ) {
            return response()->json([
                'status' => false,
                'message' => 'Cannot delete this group because it contains subcategories or products.'
            ], 422);
        }

        $group->delete();

        return response()->json([
            'status' => true,
            'message' => 'Subcategory group deleted successfully'
        ], 200);
    }
}

