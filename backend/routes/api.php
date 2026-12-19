
<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\BrandController;
use App\Http\Controllers\Api\SubcategoryController;
use App\Http\Controllers\Api\SubcategoryGroupController;
use App\Http\Controllers\Api\CartController;
use App\Http\Controllers\Api\SiteContentController;
use App\Http\Controllers\Api\BannerController;
use App\Http\Controllers\Api\CouponController;
use App\Http\Controllers\Api\WishlistController;
use App\Http\Controllers\Api\CustomerAddressController;
use App\Http\Controllers\Api\CheckoutController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\RefundController;
use App\Http\Controllers\Api\InvoiceController;
use App\Http\Controllers\Api\CheckoutSettingController;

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
Route::get('/products/trending', [ProductController::class, 'trending']);
Route::get('/products/{id}', [ProductController::class, 'show']);

// PUBLIC CATEGORY ROUTES
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{id}', [CategoryController::class, 'show']);

// PUBLIC BRAND ROUTES
Route::get('/active-brands', [BrandController::class, 'activeBrands']);

// PUBLIC SITE-CONTENT ROUTES
Route::get('/site-contents', [SiteContentController::class, 'index']);

// PUBLIC BANNER ROUTE
Route::get('/banners', [BannerController::class, 'index']);

// AUTHENTICATED ROUTES
Route::middleware('auth:sanctum')->group(function () {

    Route::get('/user', [AuthController::class, 'profile']);
    Route::put('/user/profile', [AuthController::class, 'updateProfile']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // CHECKOUT ROUTE
Route::post('/checkout', [CheckoutController::class, 'checkout']);

// ORDER MANAGEMENT
Route::get('/orders', [OrderController::class, 'myOrders']);
Route::get('/orders/{id}', [OrderController::class, 'orderDetails']);

// CUSTOMER INVOICE DOWNLOAD
Route::get( '/orders/{id}/invoice', [InvoiceController::class, 'downloadCustomerInvoice']);
Route::post('/orders', [OrderController::class, 'placeOrder']);

// CUSTOMER ORDER CANCELLATION REQUEST
Route::post(
    '/orders/{id}/cancellation-request',
    [OrderController::class, 'requestCancellation']
);


// ADMIN ORDER MANAGEMENT
Route::middleware('permission:view-orders')->group(function () {
    Route::get('/admin/orders', [OrderController::class, 'adminIndex']);

    // Get specific order details
    Route::get('/admin/orders/{id}', [OrderController::class, 'adminShow']);

      // ADMIN INVOICE DOWNLOAD
    Route::get(
        '/admin/orders/{id}/invoice',
        [InvoiceController::class, 'downloadAdminInvoice']
    );
});

// ADMIN ORDER STATUS MANAGEMENT
Route::middleware('permission:manage-orders')->group(function () {
    Route::patch('/admin/orders/{id}/status', [OrderController::class, 'updateOrderStatus']);
});

// ADMIN ORDER CANCELLATION MANAGEMENT
Route::middleware('permission:cancel-orders')->group(function () {

    // Approve cancellation request
    Route::patch(
        '/admin/orders/{id}/cancellation/approve',
        [OrderController::class, 'approveCancellation']
    );

    // Reject cancellation request
    Route::patch(
        '/admin/orders/{id}/cancellation/reject',
        [OrderController::class, 'rejectCancellation']
    );

});


// ADMIN REFUND MANAGEMENT
Route::middleware('permission:manage-returns')->group(function () {

    Route::post(
        '/admin/orders/{id}/refunds',
        [RefundController::class, 'initiateRefund']
    );

});

// RETRY RAZORPAY PAYMENT
Route::post(
    '/orders/{id}/retry-payment',
    [OrderController::class, 'retryPayment']
);


// RAZORPAY PAYMENT VERIFICATION
Route::post('/orders/verify-payment', [
    OrderController::class,
    'verifyPayment'
]);

    // CART ROUTES
Route::post('/cart/add', [CartController::class, 'addToCart']);
Route::get('/cart', [CartController::class, 'getCart']);
Route::put('/cart/update/{id}', [CartController::class, 'updateCart']);
Route::delete('/cart/remove/{id}', [CartController::class, 'removeCartItem']);
Route::delete('/cart/clear',[CartController::class, 'clearCart']);

    // WISHLIST ROUTES
    Route::get('/customer/wishlist', [WishlistController::class, 'index']);

    Route::post('/customer/wishlist', [WishlistController::class, 'store']);

    Route::delete('/customer/wishlist/{id}', [WishlistController::class, 'destroy']);

    Route::get('/customer/wishlist/count', [WishlistController::class, 'count']);

    // CUSTOMER ADDRESS MANAGEMENT
Route::get('/customer/addresses', [CustomerAddressController::class, 'index']);

Route::post('/customer/addresses', [CustomerAddressController::class, 'store']);

Route::put('/customer/addresses/{id}', [CustomerAddressController::class, 'update']);

Route::delete('/customer/addresses/{id}', [CustomerAddressController::class, 'destroy']);

Route::patch('/customer/addresses/{id}/default', [CustomerAddressController::class, 'setDefault']);

    // Brand Routes
Route::middleware('permission:manage-brands')->group(function () {
    Route::get('/brands', [BrandController::class, 'index']);
    Route::post('/brands', [BrandController::class, 'store']);
    Route::get('/brands/{id}', [BrandController::class, 'show']);
    Route::put('/brands/{id}', [BrandController::class, 'update']);
    Route::delete('/brands/{id}', [BrandController::class, 'destroy']);
});

// Subcategory Management
Route::middleware('permission:view-categories')->group(function () {
    Route::get('/subcategories', [SubcategoryController::class, 'index']);
    Route::get('/subcategories/{id}', [SubcategoryController::class, 'show']);
});

Route::middleware('permission:create-categories')->group(function () {
    Route::post('/subcategories', [SubcategoryController::class, 'store']);
});

Route::middleware('permission:edit-categories')->group(function () {
    Route::put('/subcategories/{id}', [SubcategoryController::class, 'update']);
});

Route::middleware('permission:delete-categories')->group(function () {
    Route::delete('/subcategories/{id}', [SubcategoryController::class, 'destroy']);
});

    // SUBCATEGORY GROUP MANAGEMENT

    Route::middleware('permission:view-categories')->group(function () {
        Route::get('/subcategory-groups', [SubcategoryGroupController::class, 'index']);
        Route::get('/subcategory-groups/{id}', [SubcategoryGroupController::class, 'show']);
    });

    Route::middleware('permission:create-categories')->post(
        '/subcategory-groups',
        [SubcategoryGroupController::class, 'store']
    );

    Route::middleware('permission:edit-categories')->put(
        '/subcategory-groups/{id}',
        [SubcategoryGroupController::class, 'update']
    );

    Route::middleware('permission:delete-categories')->delete(
        '/subcategory-groups/{id}',
        [SubcategoryGroupController::class, 'destroy']
    );


    // ADMIN PRODUCT VIEW ROUTES
    Route::middleware('permission:view-products')->group(function () {
        Route::get('/admin/products', [ProductController::class, 'adminIndex']);
        Route::get('/admin/products/{id}', [ProductController::class, 'adminShow']);
    });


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

    // ADMIN CHECKOUT SETTINGS
Route::middleware('permission:manage-site-content')->group(function () {

    Route::get(
        '/admin/checkout-settings',
        [CheckoutSettingController::class, 'show']
    );

    Route::put(
        '/admin/checkout-settings',
        [CheckoutSettingController::class, 'update']
    );

});

    // BANNER MANAGEMENT
Route::middleware('permission:manage-site-content')->group(function () {

    Route::get('/admin/banners', [BannerController::class, 'adminIndex']);

    Route::post('/admin/banners', [BannerController::class, 'store']);

    Route::put('/admin/banners/{id}', [BannerController::class, 'update']);

    Route::delete('/admin/banners/{id}', [BannerController::class, 'destroy']);

});

    // COUPON MANAGEMENT
    Route::middleware('permission:manage-coupons')->group(function () {
        Route::get('/admin/coupons', [CouponController::class, 'index']);
        Route::get('/admin/coupons/{id}', [CouponController::class, 'show']);
        Route::post('/admin/coupons', [CouponController::class, 'store']);
        Route::put('/admin/coupons/{id}', [CouponController::class, 'update']);
        Route::delete('/admin/coupons/{id}', [CouponController::class, 'destroy']);
    });

    // CUSTOMER COUPON ROUTE
Route::get('/customer/coupons', [CouponController::class, 'customerCoupons']);

// APPLY CUSTOMER COUPON
Route::post('/customer/coupons/apply', [CouponController::class, 'applyCoupon']);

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

    // Website Content Management
Route::middleware('permission:manage-site-content')->group(function () {
    Route::get('/admin/site-contents', [SiteContentController::class, 'adminIndex']);
    Route::post('/admin/site-contents', [SiteContentController::class, 'store']);
    Route::put('/admin/site-contents/{id}', [SiteContentController::class, 'update']);
    Route::delete('/admin/site-contents/{id}', [SiteContentController::class, 'destroy']);
});
});
