<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Cart;
use App\Models\Product;
use Illuminate\Support\Facades\Auth;

class CartController extends Controller
{
    /**
     * Get user's cart items
     */
    public function get()
    {
        $userId = Auth::id();
        
        $cartItems = Cart::with('product')
            ->where('user_id', $userId)
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->id,
                    'product_id' => $item->product_id,
                    'name' => $item->product->name,
                    'price' => $item->product->price,
                    'discount_price' => $item->product->discount_price,
                    'image' => $item->product->image,
                    'stock' => $item->product->stock,
                    'quantity' => $item->quantity,
                ];
            });

        return response()->json([
            'success' => true,
            'cart' => $cartItems,
        ]);
    }

    /**
     * Add item to cart
     */
    public function add(Request $request)
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
            'quantity' => 'required|integer|min:1',
        ]);

        $userId = Auth::id();
        $productId = $request->product_id;
        $quantity = $request->quantity;

        // Cek product
        $product = Product::find($productId);
        
        if (!$product) {
            return response()->json([
                'success' => false,
                'message' => 'Product not found'
            ], 404);
        }

        if (!$product->is_active) {
            return response()->json([
                'success' => false,
                'message' => 'Product is not available'
            ], 400);
        }

        // Cek stock
        if ($product->stock < $quantity) {
            return response()->json([
                'success' => false,
                'message' => 'Not enough stock available'
            ], 400);
        }

        // Cek apakah sudah ada di cart
        $cartItem = Cart::where('user_id', $userId)
            ->where('product_id', $productId)
            ->first();

        if ($cartItem) {
            // Update quantity
            $newQuantity = $cartItem->quantity + $quantity;
            
            if ($product->stock < $newQuantity) {
                return response()->json([
                    'success' => false,
                    'message' => 'Not enough stock available'
                ], 400);
            }
            
            $cartItem->update(['quantity' => $newQuantity]);
        } else {
            // Create new cart item
            $cartItem = Cart::create([
                'user_id' => $userId,
                'product_id' => $productId,
                'quantity' => $quantity,
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Product added to cart',
            'cart_item' => $cartItem,
        ], 201);
    }

    /**
     * Update cart item quantity
     */
    public function update(Request $request, $cartItemId)
    {
        $request->validate([
            'quantity' => 'required|integer|min:1',
        ]);

        $userId = Auth::id();
        
        $cartItem = Cart::where('id', $cartItemId)
            ->where('user_id', $userId)
            ->first();

        if (!$cartItem) {
            return response()->json([
                'success' => false,
                'message' => 'Cart item not found'
            ], 404);
        }

        // Cek stock
        $product = $cartItem->product;
        if ($product->stock < $request->quantity) {
            return response()->json([
                'success' => false,
                'message' => 'Not enough stock available'
            ], 400);
        }

        $cartItem->update(['quantity' => $request->quantity]);

        return response()->json([
            'success' => true,
            'message' => 'Cart updated',
            'cart_item' => $cartItem,
        ]);
    }

    /**
     * Remove item from cart
     */
    public function remove($cartItemId)
    {
        $userId = Auth::id();
        
        $cartItem = Cart::where('id', $cartItemId)
            ->where('user_id', $userId)
            ->first();

        if (!$cartItem) {
            return response()->json([
                'success' => false,
                'message' => 'Cart item not found'
            ], 404);
        }

        $cartItem->delete();

        return response()->json([
            'success' => true,
            'message' => 'Item removed from cart',
        ]);
    }

    /**
     * Validate cart items
     */
    public function validateItems(Request $request)
    {
        $request->validate([
            'items' => 'required|array',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        $productIds = collect($request->items)->pluck('product_id');
        $products = Product::whereIn('id', $productIds)->get();

        $validatedItems = [];
        $errors = [];

        foreach ($request->items as $item) {
            $product = $products->firstWhere('id', $item['product_id']);
            
            if (!$product) {
                $errors[] = "Product not found";
                continue;
            }

            if (!$product->is_active) {
                $errors[] = "{$product->name} is no longer available";
                continue;
            }

            if ($product->stock < $item['quantity']) {
                $errors[] = "{$product->name} only has {$product->stock} items in stock";
                continue;
            }

            $finalPrice = $product->discount_price ?? $product->price;
            
            $validatedItems[] = [
                'product' => $product,
                'quantity' => $item['quantity'],
                'subtotal' => $finalPrice * $item['quantity']
            ];
        }

        return response()->json([
            'valid' => empty($errors),
            'items' => $validatedItems,
            'errors' => $errors,
        ]);
    }
}