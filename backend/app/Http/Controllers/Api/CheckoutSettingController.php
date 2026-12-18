<?php

namespace App\Http\Controllers\Api;


use App\Http\Controllers\Controller;
use App\Models\CheckoutSetting;
use Illuminate\Http\Request;

class CheckoutSettingController extends Controller
{
    // Get current checkout settings
    public function show()
    {
        $settings = CheckoutSetting::firstOrCreate(
            ['id' => 1],
            ['shipping_charge' => 0]
        );

        return response()->json([
            'message' => 'Checkout settings fetched successfully.',
            'settings' => $settings,
        ]);
    }

    // Update checkout settings
    public function update(Request $request)
    {
        $validated = $request->validate([
            'shipping_charge' => [
                'required',
                'numeric',
                'min:0',
                'max:100000',
            ],
        ]);

        $settings = CheckoutSetting::firstOrCreate(
            ['id' => 1],
            ['shipping_charge' => 0]
        );

        $settings->update([
            'shipping_charge' => $validated['shipping_charge'],
        ]);

        return response()->json([
            'message' => 'Checkout settings updated successfully.',
            'settings' => $settings->fresh(),
        ]);
    }
}

