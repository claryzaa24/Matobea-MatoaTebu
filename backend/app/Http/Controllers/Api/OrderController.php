<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    /**
     * Create new order
     */
    public function store(Request $request)
    {
        // ✅ LOG REQUEST DATA
        Log::info('=== ORDER REQUEST START ===');
        Log::info('Request Data:', $request->all());
        Log::info('Auth User ID:', ['user_id' => Auth::id()]);
        Log::info('Bearer Token:', ['token' => $request->bearerToken() ? 'Present' : 'Missing']);

        // ✅ CEK AUTH DULU
        $userId = Auth::id();
        
        if (!$userId) {
            Log::error('User not authenticated');
            return response()->json([
                'success' => false,
                'message' => 'User not authenticated. Please login first.'
            ], 401);
        }

        try {
            // ✅ VALIDASI REQUEST
            $validated = $request->validate([
                'items' => 'required|array|min:1',
                'items.*.product_id' => 'required|exists:products,id',
                'items.*.quantity' => 'required|integer|min:1',
                
                'shipping_name' => 'required|string|max:255',
                'shipping_email' => 'required|email|max:255',
                'shipping_phone' => 'required|string|max:20',
                'shipping_address' => 'required|string',
                'shipping_city' => 'required|string|max:100',
                'shipping_province' => 'required|string|max:100',
                'shipping_postal_code' => 'required|string|max:10',
                'shipping_method' => 'required|in:regular,express',
                
                'payment_method' => 'required|in:cod,bank_transfer,e_wallet',
                'promo_code' => 'nullable|string',
                'notes' => 'nullable|string',
            ]);

            Log::info('Validation passed:', $validated);

            DB::beginTransaction();

            // Hitung subtotal dan validasi stock
            $subtotal = 0;
            $orderItems = [];

            foreach ($validated['items'] as $item) {
                $product = Product::find($item['product_id']);

                if (!$product) {
                    DB::rollBack();
                    Log::error('Product not found:', ['product_id' => $item['product_id']]);
                    return response()->json([
                        'success' => false,
                        'message' => 'Product not found'
                    ], 404);
                }

                // Cek stock
                if ($product->stock < $item['quantity']) {
                    DB::rollBack();
                    Log::warning('Insufficient stock:', [
                        'product' => $product->name,
                        'requested' => $item['quantity'],
                        'available' => $product->stock
                    ]);
                    return response()->json([
                        'success' => false,
                        'message' => "{$product->name} only has {$product->stock} items in stock"
                    ], 400);
                }

                $price = $product->discount_price ?? $product->price;
                $itemSubtotal = $price * $item['quantity'];
                $subtotal += $itemSubtotal;

                $orderItems[] = [
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'price' => $price,
                    'quantity' => $item['quantity'],
                    'subtotal' => $itemSubtotal,
                ];
            }

            Log::info('Subtotal calculated:', ['subtotal' => $subtotal]);

            // Hitung discount (jika ada promo code)
            $discount = 0;
            //  Implement promo code logic jika diperlukan

            // Hitung shipping cost
            $shippingCost = $this->calculateShipping($validated['shipping_method'], $subtotal);
            Log::info('Shipping cost:', ['cost' => $shippingCost]);

            // Total
            $total = $subtotal - $discount + $shippingCost;
            Log::info('Total calculated:', ['total' => $total]);

            // Generate order number
            $orderNumber = $this->generateOrderNumber();
            Log::info('Order number generated:', ['order_number' => $orderNumber]);

            // ✅ CREATE ORDER
            $orderData = [
                'user_id' => $userId,
                'order_number' => $orderNumber,
                'subtotal' => $subtotal,
                'discount' => $discount,
                'shipping_cost' => $shippingCost,
                'total' => $total,
                'status' => 'pending',
                'payment_method' => $validated['payment_method'],
                'payment_status' => 'unpaid',
                'shipping_name' => $validated['shipping_name'],
                'shipping_email' => $validated['shipping_email'],
                'shipping_phone' => $validated['shipping_phone'],
                'shipping_address' => $validated['shipping_address'],
                'shipping_city' => $validated['shipping_city'],
                'shipping_province' => $validated['shipping_province'],
                'shipping_postal_code' => $validated['shipping_postal_code'],
                'shipping_method' => $validated['shipping_method'],
                'promo_code' => $validated['promo_code'] ?? null,
                'notes' => $validated['notes'] ?? null,
            ];

            Log::info('Creating order with data:', $orderData);

            $order = Order::create($orderData);

            Log::info('Order created successfully:', ['order_id' => $order->id]);

            // Create order items
            foreach ($orderItems as $item) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item['product_id'],
                    'product_name' => $item['product_name'],
                    'price' => $item['price'],
                    'quantity' => $item['quantity'],
                    'subtotal' => $item['subtotal'],
                ]);

                // Update stock
                $product = Product::find($item['product_id']);
                $product->decrement('stock', $item['quantity']);
                
                Log::info('Order item created and stock updated:', [
                    'product_id' => $item['product_id'],
                    'quantity' => $item['quantity']
                ]);
            }

            DB::commit();

            Log::info('=== ORDER COMPLETED SUCCESSFULLY ===');
            Log::info('Order Number:', ['order_number' => $order->order_number]);

            return response()->json([
                'success' => true,
                'message' => 'Order created successfully',
                'order_number' => $order->order_number, //  PENTING!
                'order' => [
                    'id' => $order->id,
                    'order_number' => $order->order_number, //  DOUBLE CHECK
                    'total' => $order->total,
                    'status' => $order->status,
                ],
            ], 201);

        } catch (ValidationException $e) {
            Log::error('Validation failed:', [
                'errors' => $e->errors()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
            
        } catch (\Exception $e) {
            DB::rollBack();
            
            Log::error('Order creation failed:', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to create order: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get order by order number
     */
    public function show($orderNumber)
    {
        // ✅ EAGER LOAD items dan product dengan image
    $order = Order::with(['items.product' => function($query) {
            $query->select('id', 'name', 'slug', 'image', 'price', 'discount_price', 'stock');
        }])
        ->where('order_number', $orderNumber)
        ->first();

    if (!$order) {
        return response()->json([
            'success' => false,
            'message' => 'Order not found'
        ], 404);
    }


        // ✅ CEK APAKAH ORDER MILIK USER INI
        if ($order->user_id !== Auth::id()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        // ✅ FORMAT RESPONSE DENGAN DATA LENGKAP
    return response()->json([
        'success' => true,
        'order_number' => $order->order_number,
        'status' => $order->status,
        'payment_status' => $order->payment_status,
        'payment_method' => $order->payment_method,
        'subtotal' => $order->subtotal,
        'discount' => $order->discount,
        'shipping_cost' => $order->shipping_cost,
        'total' => $order->total,
        'promo_code' => $order->promo_code,
        'notes' => $order->notes,
        'shipping_name' => $order->shipping_name,
        'shipping_email' => $order->shipping_email,
        'shipping_phone' => $order->shipping_phone,
        'shipping_address' => $order->shipping_address,
        'shipping_city' => $order->shipping_city,
        'shipping_province' => $order->shipping_province,
        'shipping_postal_code' => $order->shipping_postal_code,
        'shipping_method' => $order->shipping_method,
        'items' => $order->items->map(function($item) {
            return [
                'id' => $item->id,
                'product_id' => $item->product_id,
                'product_name' => $item->product_name,
                'price' => $item->price,
                'quantity' => $item->quantity,
                'subtotal' => $item->subtotal,
                // ✅ TAMBAHKAN DATA PRODUCT (image, slug, dll)
                'product' => $item->product ? [
                    'id' => $item->product->id,
                    'name' => $item->product->name,
                    'slug' => $item->product->slug,
                    'image' => $item->product->image,
                    'price' => $item->product->price,
                    'discount_price' => $item->product->discount_price,
                ] : null
            ];
        }),
        'created_at' => $order->created_at->format('Y-m-d H:i:s'),
        'updated_at' => $order->updated_at->format('Y-m-d H:i:s'),
    ]);
    }

    /**
     * Get user's orders
     */
    /**
 * Get user's orders
 */
    public function myOrders()
    {
        $userId = Auth::id();
        
        if (!$userId) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 401);
        }
        
        // ✅ EAGER LOAD items dan product dengan image
        $orders = Order::with(['items.product' => function($query) {
                $query->select('id', 'name', 'slug', 'image', 'price', 'discount_price');
            }])
            ->where('user_id', $userId)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'orders' => $orders,
        ]);
    }

    /**
     * Calculate shipping cost
     */
    private function calculateShipping($method, $subtotal)
    {
        // Free shipping untuk order >= 100k
        if ($subtotal >= 100000) {
            return 0;
        }

        return $method === 'express' ? 25000 : 15000;
    }

    /**
     * Generate unique order number
     */
    private function generateOrderNumber()
    {
        do {
            $prefix = 'MTB';
            $date = date('Ymd');
            $random = strtoupper(Str::random(6));
            $orderNumber = $prefix . $date . $random;
        } while (Order::where('order_number', $orderNumber)->exists());
        
        return $orderNumber;
    }

    
}