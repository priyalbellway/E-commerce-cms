<?php

namespace App\Http\Controllers\Api;


use App\Http\Controllers\Controller;
use App\Models\Banner;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class BannerController extends Controller
{
    // Add image URLs to banner and its related images
    private function addImageUrls($banner)
    {
        $banner->loadMissing('images');

        $banner->images->each(function ($image) {
            $image->setAttribute(
                'image_url',
                $image->image
                    ? asset('storage/' . $image->image)
                    : null
            );
        });

        // Keep compatibility with existing frontend
        $firstImage = $banner->images->first();

        $banner->setAttribute(
            'image_url',
            $firstImage
                ? $firstImage->image_url
                : (
                    $banner->image
                        ? asset('storage/' . $banner->image)
                        : null
                )
        );

        return $banner;
    }

    // Public: Get active banners by placement
    public function index(Request $request)
    {
        $validated = $request->validate([
            'placement_key' => 'required|string|max:100',
        ]);

        $banners = Banner::with('images')
            ->where('placement_key', $validated['placement_key'])
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

         
$banners = $banners->filter(function ($banner) {

    // Check whether this banner has image records
    $hasImageRecords = $banner->images->isNotEmpty();

    if ($hasImageRecords) {
        // Only active images should be visible publicly
        $activeImages = $banner->images
            ->where('is_active', true)
            ->values();

        // Hide the entire banner if all its images are inactive
        if ($activeImages->isEmpty()) {
            return false;
        }

        $banner->setRelation('images', $activeImages);
    }

    $this->addImageUrls($banner);

    return true;

})->values();


        return response()->json([
            'success' => true,
            'data' => [
                'placement_key' => $validated['placement_key'],
                'display_type' => $banners->first()?->display_type ?? 'single',
                'banners' => $banners,
            ],
        ]);
    }

    // Admin: Get all banners, including inactive images
    public function adminIndex(Request $request)
    {
        $query = Banner::with('images');

        if ($request->filled('placement_key')) {
            $query->where('placement_key', $request->placement_key);
        }

        $banners = $query
            ->orderBy('placement_key')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $banners->each(function ($banner) {
            $this->addImageUrls($banner);
        });

        return response()->json([
            'success' => true,
            'data' => $banners,
        ]);
    }

    // Admin: Create one banner with multiple images
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',

            'images' => 'required_without:image|array|min:1',
            'images.*' => 'image|mimes:jpeg,png,jpg,webp|max:5120',

            'image' => 'required_without:images|image|mimes:jpeg,png,jpg,webp|max:5120',

            // Metadata for newly uploaded images
            'image_details' => 'sometimes|array',
            'image_details.*' => 'array',
            'image_details.*.heading' => 'nullable|string|max:255',
            'image_details.*.description' => 'nullable|string',
            'image_details.*.button_text' => 'nullable|string|max:100',
            'image_details.*.button_link' => 'nullable|string|max:2048',
            'image_details.*.is_active' => 'sometimes|boolean',

            // Banner-level content (used by single banners)
            'heading' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'button_text' => 'nullable|string|max:100',
            'button_link' => 'nullable|string|max:2048',

            'placement_key' => 'required|string|max:100',

            'display_type' => [
                'required',
                Rule::in(['single', 'slider', 'multiple']),
            ],

            'sort_order' => 'sometimes|integer|min:0',
            'is_active' => 'sometimes|boolean',
        ]);

        $images = $request->file('images', []);

        if (empty($images) && $request->hasFile('image')) {
            $images = [$request->file('image')];
        }

        if (
            $validated['display_type'] === 'single' &&
            count($images) !== 1
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Single Banner mode allows exactly one image.',
            ], 422);
        }

        if (
            in_array($validated['display_type'], ['slider', 'multiple']) &&
            count($images) < 2
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Please upload at least two images for Slider or Multiple mode.',
            ], 422);
        }

        $existingBanner = Banner::where(
            'placement_key',
            $validated['placement_key']
        )->first();

        if (
            $existingBanner &&
            $existingBanner->display_type !== $validated['display_type']
        ) {
            return response()->json([
                'success' => false,
                'message' => 'This placement already uses the "' .
                    $existingBanner->display_type .
                    '" display type.',
            ], 422);
        }

        $imageDetails = $validated['image_details'] ?? [];
        $storedImages = [];

        try {
            $banner = DB::transaction(function () use (
                $validated,
                $images,
                $imageDetails,
                &$storedImages
            ) {
                $imagePaths = [];

                foreach ($images as $index => $image) {
                    $path = $image->store('banners', 'public');

                    $storedImages[] = $path;
                    $imagePaths[] = $path;
                }

                // Create one banner record
                $banner = Banner::create([
                    'name' => $validated['name'],
                    'image' => $imagePaths[0],
                    'heading' => $validated['heading'] ?? null,
                    'description' => $validated['description'] ?? null,
                    'button_text' => $validated['button_text'] ?? null,
                    'button_link' => $validated['button_link'] ?? null,
                    'placement_key' => $validated['placement_key'],
                    'display_type' => $validated['display_type'],
                    'sort_order' => $validated['sort_order'] ?? 0,
                    'is_active' => $validated['is_active'] ?? true,
                ]);

                // Create image records with individual content
                foreach ($imagePaths as $index => $path) {
                    $details = $imageDetails[$index] ?? [];

                    $banner->images()->create([
                        'image' => $path,
                        'heading' => $details['heading'] ?? null,
                        'description' => $details['description'] ?? null,
                        'button_text' => $details['button_text'] ?? null,
                        'button_link' => $details['button_link'] ?? null,
                        'is_active' => $details['is_active'] ?? true,
                        'sort_order' => $index,
                    ]);
                }

                return $banner;
            });
        } catch (\Throwable $e) {
            foreach ($storedImages as $path) {
                Storage::disk('public')->delete($path);
            }

            throw $e;
        }

        $banner->load('images');
        $this->addImageUrls($banner);

        return response()->json([
            'success' => true,
            'message' => 'Banner created successfully.',
            'data' => $banner,
        ], 201);
    }

    // Admin: Update banner and manage its images
    public function update(Request $request, $id)
    {
        $banner = Banner::with('images')->findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',

            // New images to append
            'images' => 'sometimes|array',
            'images.*' => 'image|mimes:jpeg,png,jpg,webp|max:5120',

            // Old single-image frontend compatibility
            'image' => 'sometimes|image|mimes:jpeg,png,jpg,webp|max:5120',

            // IDs of existing images to remove
            'removed_image_ids' => 'sometimes|array',
            'removed_image_ids.*' => 'integer',

            // Metadata for newly uploaded images
            'image_details' => 'sometimes|array',
            'image_details.*' => 'array',
            'image_details.*.heading' => 'nullable|string|max:255',
            'image_details.*.description' => 'nullable|string',
            'image_details.*.button_text' => 'nullable|string|max:100',
            'image_details.*.button_link' => 'nullable|string|max:2048',
            'image_details.*.is_active' => 'sometimes|boolean',

            // Metadata updates for existing images
            'existing_image_details' => 'sometimes|array',
            'existing_image_details.*' => 'array',
            'existing_image_details.*.heading' => 'sometimes|nullable|string|max:255',
            'existing_image_details.*.description' => 'sometimes|nullable|string',
            'existing_image_details.*.button_text' => 'sometimes|nullable|string|max:100',
            'existing_image_details.*.button_link' => 'sometimes|nullable|string|max:2048',
            'existing_image_details.*.is_active' => 'sometimes|boolean',

            // Banner-level content
            'heading' => 'sometimes|nullable|string|max:255',
            'description' => 'sometimes|nullable|string',
            'button_text' => 'sometimes|nullable|string|max:100',
            'button_link' => 'sometimes|nullable|string|max:2048',

            'placement_key' => 'sometimes|required|string|max:100',

            'display_type' => [
                'sometimes',
                'required',
                Rule::in(['single', 'slider', 'multiple']),
            ],

            'sort_order' => 'sometimes|integer|min:0',
            'is_active' => 'sometimes|boolean',
        ]);

        $newDisplayType = $validated['display_type'] ?? $banner->display_type;
        $newPlacement = $validated['placement_key'] ?? $banner->placement_key;

        $uploadedImages = $request->file('images', []);
        $legacySingleImage = false;

        // Old frontend sends "image" when replacing one image
        if (empty($uploadedImages) && $request->hasFile('image')) {
            $uploadedImages = [$request->file('image')];
            $legacySingleImage = true;
        }

        $removedIds = $validated['removed_image_ids'] ?? [];
        $existingImages = $banner->images;

        // Verify that every removed image belongs to this banner
        $imagesToRemove = $existingImages->whereIn('id', $removedIds);

        if ($imagesToRemove->count() !== count(array_unique($removedIds))) {
            return response()->json([
                'success' => false,
                'message' => 'One or more selected images do not belong to this banner.',
            ], 422);
        }

        // Legacy single-image replacement removes all old images
        if ($legacySingleImage) {
            $imagesToRemove = $existingImages;
        }

        $remainingCount = $existingImages->count()
            - $imagesToRemove->count()
            + count($uploadedImages);

        if (
            $newDisplayType === 'single' &&
            $remainingCount !== 1
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Single Banner mode must contain exactly one image.',
            ], 422);
        }

        if (
            in_array($newDisplayType, ['slider', 'multiple']) &&
            $remainingCount < 2
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Slider or Multiple mode must contain at least two images.',
            ], 422);
        }

        // Check display type consistency in the placement
        $conflictingBanner = Banner::where('placement_key', $newPlacement)
            ->where('id', '!=', $banner->id)
            ->first();

        if (
            $conflictingBanner &&
            $conflictingBanner->display_type !== $newDisplayType
        ) {
            return response()->json([
                'success' => false,
                'message' => 'All banners in the same placement must use the same display type.',
            ], 422);
        }

        $imageDetails = $validated['image_details'] ?? [];
        $existingImageDetails = $validated['existing_image_details'] ?? [];

        // Verify that metadata IDs belong to this banner
        $existingImageIds = $existingImages->pluck('id')->map(
            fn ($imageId) => (string) $imageId
        )->all();

        foreach (array_keys($existingImageDetails) as $imageId) {
            if (!in_array((string) $imageId, $existingImageIds, true)) {
                return response()->json([
                    'success' => false,
                    'message' => 'One or more image details do not belong to this banner.',
                ], 422);
            }
        }

        $storedImages = [];
        $oldImagePaths = [];

        foreach ($imagesToRemove as $image) {
            $oldImagePaths[] = $image->image;
        }

        try {
            DB::transaction(function () use (
                $banner,
                $validated,
                $uploadedImages,
                $imagesToRemove,
                $imageDetails,
                $existingImageDetails,
                &$storedImages
            ) {
                $updateData = $validated;

                unset(
                    $updateData['images'],
                    $updateData['image'],
                    $updateData['removed_image_ids'],
                    $updateData['image_details'],
                    $updateData['existing_image_details']
                );

                $banner->update($updateData);

                // Update metadata of existing images
                foreach ($existingImageDetails as $imageId => $details) {
                    $image = $banner->images()
                        ->where('id', $imageId)
                        ->first();

                    if ($image) {
                        $image->update($details);
                    }
                }

                // Delete selected image records
                foreach ($imagesToRemove as $image) {
                    $image->delete();
                }

                // Append newly uploaded images
                $nextSortOrder = (int) $banner->images()
                    ->max('sort_order') + 1;

                foreach ($uploadedImages as $index => $image) {
                    $path = $image->store('banners', 'public');

                    $storedImages[] = $path;

                    $details = $imageDetails[$index] ?? [];

                    $banner->images()->create([
                        'image' => $path,
                        'heading' => $details['heading'] ?? null,
                        'description' => $details['description'] ?? null,
                        'button_text' => $details['button_text'] ?? null,
                        'button_link' => $details['button_link'] ?? null,
                        'is_active' => $details['is_active'] ?? true,
                        'sort_order' => $nextSortOrder + $index,
                    ]);
                }

                // Keep legacy image column synced with first image
                $firstImage = $banner->images()
                    ->orderBy('sort_order')
                    ->orderBy('id')
                    ->first();

                $banner->update([
                    'image' => $firstImage?->image,
                ]);
            });
        } catch (\Throwable $e) {
            foreach ($storedImages as $path) {
                Storage::disk('public')->delete($path);
            }

            throw $e;
        }

        // Delete removed physical files after successful DB update
        foreach ($oldImagePaths as $path) {
            if ($path) {
                Storage::disk('public')->delete($path);
            }
        }

        $banner->refresh();
        $banner->load('images');
        $this->addImageUrls($banner);

        return response()->json([
            'success' => true,
            'message' => 'Banner updated successfully.',
            'data' => $banner,
        ]);
    }

    // Admin: Delete banner and its images
    public function destroy($id)
    {
        $banner = Banner::with('images')->findOrFail($id);

        $imagePaths = $banner->images
            ->pluck('image')
            ->filter()
            ->unique()
            ->values()
            ->all();

        // Also include legacy image if it is not in the relation
        if (
            $banner->image &&
            !in_array($banner->image, $imagePaths)
        ) {
            $imagePaths[] = $banner->image;
        }

        $banner->delete();

        foreach ($imagePaths as $path) {
            Storage::disk('public')->delete($path);
        }

        return response()->json([
            'success' => true,
            'message' => 'Banner deleted successfully.',
        ]);
    }
}
