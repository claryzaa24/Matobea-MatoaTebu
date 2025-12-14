<?php

// routes/api.php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\CartController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\PromoCodeController;
use App\Http\Controllers\Api\ReviewController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public Routes
Route::prefix('v1')->group(function () {
    
    // Auth
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    
    // Products
    Route::get('/products', [ProductController::class, 'index']);
    Route::get('/products/featured', [ProductController::class, 'featured']);
    Route::get('/products/{slug}', [ProductController::class, 'show']);
    Route::get('/products/{slug}/related', [ProductController::class, 'related']);
    
    // Categories
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/categories/{slug}', [CategoryController::class, 'show']);
    
    // Cart Validation
    Route::post('/cart/validate', [CartController::class, 'validateItems']);
    
    // Promo Codes
    Route::post('/promo-codes/validate', [PromoCodeController::class, 'validate']);
    
    // Guest Order Creation (optional - if you allow guest checkout)
    Route::post('/orders', [OrderController::class, 'store']);
    Route::get('/orders/{orderNumber}', [OrderController::class, 'show']);
    Route::get('/my-orders', [OrderController::class, 'myOrders']);
});

// Protected Routes (Require Authentication)
Route::prefix('v1')->middleware('auth:sanctum')->group(function () {
    
    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    Route::put('/user/profile', [AuthController::class, 'updateProfile']);

    // Orders (User's own orders)
    Route::post('/orders', [OrderController::class, 'store']); // INI YANG PENTING
    Route::get('/orders/{orderNumber}', [OrderController::class, 'show']);
    Route::get('/my-orders', [OrderController::class, 'myOrders']);

    // CART ROUTES (PROTECTED)
    Route::get('/cart', [CartController::class, 'get']);
    Route::post('/cart', [CartController::class, 'add']);
    Route::put('/cart/{id}', [CartController::class, 'update']);
    Route::delete('/cart/{id}', [CartController::class, 'remove']);        
    
    // Reviews
    Route::post('/products/{productId}/reviews', [ReviewController::class, 'store']);
    Route::put('/reviews/{id}', [ReviewController::class, 'update']);
    Route::delete('/reviews/{id}', [ReviewController::class, 'destroy']);
});

// Admin Routes (Require Admin Authentication)
Route::prefix('v1/admin')->middleware(['auth:sanctum', 'admin'])->group(function () {
    
    // Categories Management
    Route::apiResource('categories', CategoryController::class);
    
    // Products Management
    Route::apiResource('products', ProductController::class)->except(['index', 'show']);
    Route::post('products/{id}/upload-image', [ProductController::class, 'uploadImage']);
    
    // Orders Management
    Route::get('orders', [OrderController::class, 'adminIndex']);
    Route::put('orders/{id}/status', [OrderController::class, 'updateStatus']);
    Route::put('orders/{id}/payment', [OrderController::class, 'updatePaymentStatus']);
    
    // Promo Codes Management
    Route::apiResource('promo-codes', PromoCodeController::class);
    
    // Reviews Management
    Route::get('reviews', [ReviewController::class, 'adminIndex']);
    Route::put('reviews/{id}/approve', [ReviewController::class, 'approve']);
    
    // Statistics
    Route::get('stats/dashboard', [StatsController::class, 'dashboard']);
});


    Route::middleware('auth:sanctum')->group(function () {
        // ... routes lain
    
    Route::get('/my-orders', [OrderController::class, 'myOrders']); //  INI
    Route::get('/orders/{orderNumber}', [OrderController::class, 'show']);
});