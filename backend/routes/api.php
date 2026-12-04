
<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\CategoryController;

// PUBLIC AUTH ROUTES
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// FORGOT PASSWORD & RESET PASSWORD
Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/reset-password', [AuthController::class, 'resetPassword']);

// GOOGLE LOGIN TOKEN EXCHANGE
Route::post('/auth/google/exchange', [AuthController::class, 'googleExchange']);

// SEPARATE ADMIN LOGIN
Route::post('/admin/login', [AuthController::class, 'adminLogin']);

// PUBLIC PRODUCT ROUTES
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{id}', [ProductController::class, 'show']);

// PUBLIC CATEGORY ROUTES
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{id}', [CategoryController::class, 'show']);

// AUTHENTICATED ROUTES
Route::middleware('auth:sanctum')->group(function () {

    Route::get('/user', [AuthController::class, 'profile']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // PRODUCT MANAGEMENT
    Route::middleware('permission:create-products')->post(
        '/products',
        [ProductController::class, 'store']
    );

    Route::middleware('permission:edit-products')->put(
        '/products/{id}',
        [ProductController::class, 'update']
    );

    Route::middleware('permission:delete-products')->delete(
        '/products/{id}',
        [ProductController::class, 'destroy']
    );

    // CATEGORY MANAGEMENT
    Route::middleware('permission:create-categories')->post(
        '/categories',
        [CategoryController::class, 'store']
    );

    Route::middleware('permission:edit-categories')->put(
        '/categories/{id}',
        [CategoryController::class, 'update']
    );

    Route::middleware('permission:delete-categories')->delete(
        '/categories/{id}',
        [CategoryController::class, 'destroy']
    );
});
