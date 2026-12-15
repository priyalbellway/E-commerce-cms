<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;

use App\Models\CustomerAddress;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\DB;

class CustomerAddressController extends Controller
{
    // GET CUSTOMER ADDRESSES
    public function index(Request $request)
    {
        $addresses = $request->user()
            ->addresses()
            ->orderByDesc('is_default')
            ->latest()
            ->get();

        return response()->json([
            'status' => true,
            'addresses' => $addresses,
        ]);
    }

    // ADD NEW ADDRESS
    public function store(Request $request)
    {
        $validated = $request->validate([
            'type' => ['required', Rule::in(['Home', 'Office', 'Other'])],
            'custom_label' => 'nullable|string|max:100|required_if:type,Other',
            'full_name' => 'required|string|max:255',
            'phone' => 'required|string|max:20',
            'address_line_1' => 'required|string|max:255',
            'address_line_2' => 'nullable|string|max:255',
            'city' => 'required|string|max:100',
            'state' => 'required|string|max:100',
            'postal_code' => 'required|string|max:15',
            'country' => 'required|string|max:100',
            'is_default' => 'sometimes|boolean',
        ]);

        $user = $request->user();

        $address = DB::transaction(function () use ($user, $validated) {

            $makeDefault = $validated['is_default'] ?? false;

            if ($user->addresses()->doesntExist()) {
                $makeDefault = true;
            }

            if ($makeDefault) {
                $user->addresses()->update(['is_default' => false]);
            }

            $validated['is_default'] = $makeDefault;

            return $user->addresses()->create($validated);
        });

        return response()->json([
            'status' => true,
            'message' => 'Address added successfully.',
            'address' => $address,
        ], 201);
    }

    // UPDATE ADDRESS
    public function update(Request $request, $id)
    {
        $user = $request->user();

        $address = $user->addresses()->findOrFail($id);

        $validated = $request->validate([
            'type' => ['required', Rule::in(['Home', 'Office', 'Other'])],
            'custom_label' => 'nullable|string|max:100|required_if:type,Other',
            'full_name' => 'required|string|max:255',
            'phone' => 'required|string|max:20',
            'address_line_1' => 'required|string|max:255',
            'address_line_2' => 'nullable|string|max:255',
            'city' => 'required|string|max:100',
            'state' => 'required|string|max:100',
            'postal_code' => 'required|string|max:15',
            'country' => 'required|string|max:100',
            'is_default' => 'sometimes|boolean',
        ]);

        DB::transaction(function () use ($user, $address, $validated) {

            $makeDefault = $validated['is_default'] ?? $address->is_default;

            if ($makeDefault) {
                $user->addresses()
                    ->where('id', '!=', $address->id)
                    ->update(['is_default' => false]);
            }

            $validated['is_default'] = $makeDefault;

            $address->update($validated);
        });

        return response()->json([
            'status' => true,
            'message' => 'Address updated successfully.',
            'address' => $address->fresh(),
        ]);
    }

    // DELETE ADDRESS
    public function destroy(Request $request, $id)
    {
        $user = $request->user();

        $address = $user->addresses()->findOrFail($id);

        $wasDefault = $address->is_default;

        DB::transaction(function () use ($user, $address, $wasDefault) {

            $address->delete();

            if ($wasDefault) {
                $nextAddress = $user->addresses()->latest()->first();

                if ($nextAddress) {
                    $nextAddress->update(['is_default' => true]);
                }
            }
        });

        return response()->json([
            'status' => true,
            'message' => 'Address deleted successfully.',
        ]);
    }

    // SET DEFAULT ADDRESS
    public function setDefault(Request $request, $id)
    {
        $user = $request->user();

        $address = $user->addresses()->findOrFail($id);

        DB::transaction(function () use ($user, $address) {

            $user->addresses()->update(['is_default' => false]);

            $address->update(['is_default' => true]);
        });

        return response()->json([
            'status' => true,
            'message' => 'Default address updated successfully.',
            'address' => $address->fresh(),
        ]);
    }
}
