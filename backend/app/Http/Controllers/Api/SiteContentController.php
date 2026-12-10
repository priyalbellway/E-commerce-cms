<?php

namespace App\Http\Controllers\Api;



use App\Http\Controllers\Controller;
use App\Models\SiteContent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class SiteContentController extends Controller
{
    // Add image URL to content
    private function addImageUrl($content)
    {
        $content->setAttribute(
            'image_url',
            $content->type === 'image' && $content->value
                ? (
                    filter_var($content->value, FILTER_VALIDATE_URL)
                        ? $content->value
                        : asset('storage/' . $content->value)
                )
                : null
        );

        return $content;
    }

    // Public: Get active website content
    public function index()
    {
        $contents = SiteContent::where('is_active', true)
            ->orderBy('section')
            ->orderBy('sort_order')
            ->get();

        $contents->each(function ($content) {
            $this->addImageUrl($content);
        });

        return response()->json([
            'success' => true,
            'data' => $contents,
        ]);
    }

    // Admin: Get all website content
    public function adminIndex()
    {
        $contents = SiteContent::orderBy('section')
            ->orderBy('sort_order')
            ->get();

        $contents->each(function ($content) {
            $this->addImageUrl($content);
        });

        return response()->json([
            'success' => true,
            'data' => $contents,
        ]);
    }

    // Admin: Create website content
    public function store(Request $request)
    {
        $validated = $request->validate([
            'section' => 'required|string|max:100',
            'key' => 'required|string|max:150|unique:site_contents,key',
            'value' => 'nullable|string',
            'type' => [
                'required',
                Rule::in(['text', 'image', 'link', 'json']),
            ],
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
            'is_active' => 'sometimes|boolean',
            'sort_order' => 'sometimes|integer|min:0',
        ]);

        // Upload image when type is image
        if ($validated['type'] === 'image' && $request->hasFile('image')) {
            $validated['value'] = $request->file('image')
                ->store('site-content', 'public');
        } elseif ($validated['type'] === 'image' && empty($validated['value'])) {
            return response()->json([
                'success' => false,
                'message' => 'Please upload an image or provide an image URL.',
            ], 422);
        }

        unset($validated['image']);

        $content = SiteContent::create($validated);

        $this->addImageUrl($content);

        return response()->json([
            'success' => true,
            'message' => 'Website content created successfully.',
            'data' => $content,
        ], 201);
    }

    // Admin: Update website content
    public function update(Request $request, $id)
    {
        $content = SiteContent::findOrFail($id);

        $validated = $request->validate([
            'section' => 'sometimes|required|string|max:100',
            'key' => [
                'sometimes',
                'required',
                'string',
                'max:150',
                Rule::unique('site_contents', 'key')->ignore($content->id),
            ],
            'value' => 'sometimes|nullable|string',
            'type' => [
                'sometimes',
                'required',
                Rule::in(['text', 'image', 'link', 'json']),
            ],
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
            'is_active' => 'sometimes|boolean',
            'sort_order' => 'sometimes|integer|min:0',
        ]);

        $oldValue = $content->value;
        $newImage = null;

        $newType = $validated['type'] ?? $content->type;

        // Upload replacement image
        if ($request->hasFile('image')) {
            if ($newType !== 'image') {
                return response()->json([
                    'success' => false,
                    'message' => 'Image upload requires content type image.',
                ], 422);
            }

            $newImage = $request->file('image')
                ->store('site-content', 'public');

            $validated['value'] = $newImage;
        } elseif (
            $newType === 'image' &&
            empty($validated['value']) &&
            empty($oldValue)
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Please upload an image or provide an image URL.',
            ], 422);
        }

        unset($validated['image']);

        try {
            $content->update($validated);

            // Delete previous uploaded image after successful update
            if (
                $newImage &&
                $oldValue &&
                !filter_var($oldValue, FILTER_VALIDATE_URL)
            ) {
                Storage::disk('public')->delete($oldValue);
            }
        } catch (\Throwable $e) {
            // Delete newly uploaded image if update fails
            if ($newImage) {
                Storage::disk('public')->delete($newImage);
            }

            throw $e;
        }

        $content->refresh();

        $this->addImageUrl($content);

        return response()->json([
            'success' => true,
            'message' => 'Website content updated successfully.',
            'data' => $content,
        ]);
    }

    // Admin: Delete website content
    public function destroy($id)
    {
        $content = SiteContent::findOrFail($id);

        $value = $content->value;
        $isUploadedImage = (
            $content->type === 'image' &&
            $value &&
            !filter_var($value, FILTER_VALIDATE_URL)
        );

        $content->delete();

        if ($isUploadedImage) {
            Storage::disk('public')->delete($value);
        }

        return response()->json([
            'success' => true,
            'message' => 'Website content deleted successfully.',
        ]);
    }
}
