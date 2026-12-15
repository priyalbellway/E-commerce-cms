<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

use Laravel\Socialite\Facades\Socialite;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Validator;

use Illuminate\Support\Facades\Storage;

class AuthController extends Controller
{
    // REGISTER CUSTOMER
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
        ]);

        $token = $user->createToken('customer_token')->plainTextToken;

        return response()->json([
            'status' => true,
            'message' => 'Registration successful!',
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'roles' => [],
                'permissions' => [],
            ],
        ], 201);
    }


    // CUSTOMER LOGIN
    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $validated['email'])->first();

        if (!$user || !Hash::check(
            $validated['password'],
            $user->password
        )) {
            return response()->json([
                'status' => false,
                'message' => 'Invalid email or password.',
            ], 401);
        }

        // Block all staff accounts from customer login
        if ($user->roles()->exists()) {
            return response()->json([
                'status' => false,
                'message' => 'Staff accounts cannot use customer login. Please use Admin Login.',
            ], 403);
        }

        $token = $user->createToken('customer_token')->plainTextToken;

        return response()->json([
            'status' => true,
            'message' => 'Customer login successful!',
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'roles' => $user->getRoleNames(),
                'permissions' => $user->getAllPermissions()->pluck('name'),
            ],
        ]);
    }


    // ADMIN LOGIN
    public function adminLogin(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $validated['email'])->first();

        if (!$user || !Hash::check(
            $validated['password'],
            $user->password
        )) {
            return response()->json([
                'status' => false,
                'message' => 'Invalid admin email or password.',
            ], 401);
        }

        // Only Admin role is allowed
        if (!$user->hasRole('Admin')) {
            return response()->json([
                'status' => false,
                'message' => 'Access denied. Only Admin accounts can use this login.',
            ], 403);
        }

        $token = $user->createToken('admin_token')->plainTextToken;

        return response()->json([
            'status' => true,
            'message' => 'Admin login successful!',
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'roles' => $user->getRoleNames(),
                'permissions' => $user->getAllPermissions()->pluck('name'),
            ],
        ]);
    }

    // FORGOT PASSWORD
public function forgotPassword(Request $request)
{
    $request->validate([
        'email' => 'required|email|exists:users,email',
    ]);

    $status = Password::sendResetLink(
        $request->only('email')
    );

    if ($status === Password::RESET_LINK_SENT) {
        return response()->json([
            'status' => true,
            'message' => 'Password reset link sent to your email.',
        ]);
    }

    return response()->json([
        'status' => false,
        'message' => 'Unable to send password reset link. Please try again.',
    ], 400);
}

// RESET PASSWORD
public function resetPassword(Request $request)
{
    $request->validate([
        'token' => 'required|string',
        'email' => 'required|email',
        'password' => 'required|string|min:8|confirmed',
    ]);

    $status = Password::reset(
        $request->only(
            'email',
            'password',
            'password_confirmation',
            'token'
        ),
        function (User $user, string $password) {

            $user->forceFill([
                'password' => $password,
            ])->save();

            // Revoke existing login tokens
            $user->tokens()->delete();
        }
    );

    if ($status === Password::PASSWORD_RESET) {
        return response()->json([
            'status' => true,
            'message' => 'Password reset successful!',
        ]);
    }

    return response()->json([
        'status' => false,
        'message' => 'Invalid or expired password reset link.',
    ], 400);
}

        // GOOGLE LOGIN REDIRECT
    public function googleRedirect()
    {
        return Socialite::driver('google')->redirect();
    }

    // GOOGLE LOGIN CALLBACK
    public function googleCallback()
    {
        $googleUser = Socialite::driver('google')->user();

        // Accept only verified Google email addresses
        if (
            !($googleUser->user['verified_email'] ?? false) ||
            empty($googleUser->getEmail())
        ) {
            return redirect(
                rtrim(env('FRONTEND_URL', 'http://localhost:5173'), '/') .
                '/login?error=google_email_not_verified'
            );
        }

        // Find customer using Google ID first, then email
        $user = User::where('google_id', $googleUser->getId())->first();

        if (!$user) {
            $user = User::where('email', $googleUser->getEmail())->first();
        }

        // Do not allow staff accounts through customer Google login
        if ($user && $user->roles()->exists()) {
            return redirect(
                rtrim(env('FRONTEND_URL', 'http://localhost:5173'), '/') .
                '/login?error=staff_account'
            );
        }

        if ($user) {
            // Do not link a different Google account to an already linked account
            if (
                $user->google_id &&
                $user->google_id !== $googleUser->getId()
            ) {
                return redirect(
                    rtrim(env('FRONTEND_URL', 'http://localhost:5173'), '/') .
                    '/login?error=google_account_mismatch'
                );
            }

            // Link Google ID to an existing customer
            if (!$user->google_id) {
                $user->google_id = $googleUser->getId();
                $user->save();
            }
        } else {
            // Create a new customer
            $user = User::create([
                'name' => $googleUser->getName() ?? 'NOVA Customer',
                'email' => $googleUser->getEmail(),
                'google_id' => $googleUser->getId(),
                'password' => Str::random(32),
            ]);
        }

        // Generate Laravel Sanctum token
        $token = $user->createToken('customer_token')->plainTextToken;

        // Store token temporarily for one-time exchange with frontend
        $code = Str::random(64);

        Cache::put('google_login_' . $code, [
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'roles' => [],
                'permissions' => [],
            ],
        ], now()->addSeconds(60));

        $frontendUrl = rtrim(
            env('FRONTEND_URL', 'http://localhost:5173'),
            '/'
        );

        return redirect()->away(
            $frontendUrl . '/auth/google/callback?code=' . urlencode($code)
        );
    }

    // EXCHANGE GOOGLE LOGIN CODE FOR SANCTUM TOKEN
public function googleExchange(Request $request)
{
    $request->validate([
        'code' => 'required|string',
    ]);

    // Retrieve and delete code (one-time use)
    $loginData = Cache::pull('google_login_' . $request->code);

    if (!$loginData) {
        return response()->json([
            'status' => false,
            'message' => 'Invalid or expired Google login code.',
        ], 401);
    }

    return response()->json([
        'status' => true,
        'message' => 'Google login successful!',
        'token' => $loginData['token'],
        'user' => $loginData['user'],
    ]);
}


    // LOGOUT
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'status' => true,
            'message' => 'Logout successful!',
        ]);
    }


    
// GET LOGGED-IN USER PROFILE
public function profile(Request $request)
{
    $user = $request->user();

    return response()->json([
        'status' => true,
        'user' => [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'profile_image' => $user->profile_image
                ? asset('storage/' . $user->profile_image)
                : null,
            'date_of_birth' => $user->date_of_birth,
            'gender' => $user->gender,
            'roles' => $user->getRoleNames(),
            'permissions' => $user->getAllPermissions()->pluck('name'),
        ],
    ]);
}

// UPDATE CUSTOMER PROFILE
public function updateProfile(Request $request)
{
    $user = $request->user();

    $validated = $request->validate([
        'name' => 'required|string|max:255',
        'email' => 'required|email|max:255|unique:users,email,' . $user->id,
        'phone' => 'nullable|string|max:20',
        'date_of_birth' => 'nullable|date|before_or_equal:today',
        'gender' => 'nullable|in:Male,Female,Other',
        'profile_image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
    ]);

    if ($request->hasFile('profile_image')) {

        // Delete old profile image
        if ($user->profile_image) {
            Storage::disk('public')->delete($user->profile_image);
        }

        // Store new profile image
        $validated['profile_image'] = $request
            ->file('profile_image')
            ->store('profiles', 'public');
    }

    $user->update($validated);

    return response()->json([
        'status' => true,
        'message' => 'Profile updated successfully.',
        'user' => [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'profile_image' => $user->profile_image
                ? asset('storage/' . $user->profile_image)
                : null,
            'date_of_birth' => $user->date_of_birth,
            'gender' => $user->gender,
        ],
    ]);
}

}
