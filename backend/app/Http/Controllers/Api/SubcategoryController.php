<?php

namespace App\Http\Controllers\Api;


use App\Http\Controllers\Controller;
use App\Models\Subcategory;
use App\Models\SubcategoryGroup;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Str;

class SubcategoryController extends Controller
{
    // 1. Get all subcategories
    public function index()
    {
        $subcategories = Subcategory::with([
            'subcategoryGroup:id,category_id,name',
            'subcategoryGroup.category:id,name'
        ])
            ->latest()
            ->get();

        return response()->json([
            'status' => true,
            'message' => 'Subcategories fetched successfully',
            'data' => $subcategories
        ], 200);
    }

    // 2. Get single subcategory
    public function show($id)
    {
        $subcategory = Subcategory::with([
            'subcategoryGroup:id,category_id,name',
            'subcategoryGroup.category:id,name'
        ])->findOrFail($id);

        return response()->json([
            'status' => true,
            'message' => 'Subcategory fetched successfully',
            'data' => $subcategory
        ], 200);
    }

    // 3. Create subcategory
    public function store(Request $request)
    {
        $validated = $request->validate([
            'subcategory_group_id' => 'required|exists:subcategory_groups,id',

            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('subcategories', 'name')
                    ->where('subcategory_group_id', $request->subcategory_group_id),
            ],

            'status' => 'sometimes|boolean',
        ]);

        $validated['slug'] = Str::slug($validated['name']);

        $subcategory = Subcategory::create($validated);

        $subcategory->load([
            'subcategoryGroup:id,category_id,name',
            'subcategoryGroup.category:id,name'
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Subcategory created successfully',
            'data' => $subcategory
        ], 201);
    }

    // 4. Update subcategory
    public function update(Request $request, $id)
    {
        $subcategory = Subcategory::findOrFail($id);

        $validated = $request->validate([
            'subcategory_group_id' => [
                'sometimes',
                'required',
                'exists:subcategory_groups,id'
            ],

            'name' => [
                'sometimes',
                'required',
                'string',
                'max:255',
                Rule::unique('subcategories', 'name')
                    ->where(
                        'subcategory_group_id',
                        $request->input(
                            'subcategory_group_id',
                            $subcategory->subcategory_group_id
                        )
                    )
                    ->ignore($id),
            ],

            'status' => 'sometimes|boolean',
        ]);

        if (isset($validated['name'])) {
            $validated['slug'] = Str::slug($validated['name']);
        }

        $subcategory->update($validated);

        $subcategory->load([
            'subcategoryGroup:id,category_id,name',
            'subcategoryGroup.category:id,name'
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Subcategory updated successfully',
            'data' => $subcategory
        ], 200);
    }

    // 5. Delete subcategory
    public function destroy($id)
    {
        $subcategory = Subcategory::findOrFail($id);

        // Prevent deletion if products are using this subcategory
        if ($subcategory->products()->exists()) {
            return response()->json([
                'status' => false,
                'message' => 'This subcategory is assigned to products and cannot be deleted.'
            ], 422);
        }

        $subcategory->delete();

        return response()->json([
            'status' => true,
            'message' => 'Subcategory deleted successfully'
        ], 200);
    }
}
