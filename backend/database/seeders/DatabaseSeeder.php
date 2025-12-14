<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Category;
use App\Models\Product;
use App\Models\PromoCode;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run()
    {
        $this->call([
            CategorySeeder::class,
            ProductSeeder::class,
            PromoCodeSeeder::class,
        ]);
    }
}

// database/seeders/CategorySeeder.php
class CategorySeeder extends Seeder
{
    public function run()
    {
        $categories = [
            [
                'name' => 'Candy',
                'slug' => 'candy',
                'description' => 'Sweet treats made from natural matoa',
                'is_active' => true,
            ],
            [
                'name' => 'Drink',
                'slug' => 'drink',
                'description' => 'Refreshing beverages with natural sweetness',
                'is_active' => true,
            ],
            [
                'name' => 'Dessert',
                'slug' => 'dessert',
                'description' => 'Delightful desserts for every occasion',
                'is_active' => true,
            ],
            [
                'name' => 'Snack',
                'slug' => 'snack',
                'description' => 'Crispy and delicious snacks',
                'is_active' => true,
            ],
            [
                'name' => 'Syrup',
                'slug' => 'syrup',
                'description' => 'Natural sweeteners from sugarcane',
                'is_active' => true,
            ],
        ];

        foreach ($categories as $category) {
            Category::create($category);
        }
    }
}

// database/seeders/ProductSeeder.php
class ProductSeeder extends Seeder
{
    public function run()
    {
        $products = [
            [
                'category_id' => 1, // Candy
                'name' => 'Manisan Matoa',
                'slug' => 'manisan-matoa',
                'description' => 'A delightful fusion of matoa pieces and fresh mango, offering a bright, natural sweetness and the vibrant freshness of the tropics.',
                'price' => 45000,
                'discount_price' => null,
                'image' => '/hero/hr1.png',
                'stock' => 50,
                'rating' => 4.8,
                'reviews_count' => 24,
                'badge' => 'best-seller',
                'is_active' => true,
                'is_featured' => true,
            ],
            [
                'category_id' => 2, // Drink
                'name' => 'Alpukat Tebu',
                'slug' => 'alpukat-tebu',
                'description' => 'The natural sweetness of sugarcane blended with the creaminess of avocado creates a refreshing, light, and silky flavor experience.',
                'price' => 35000,
                'discount_price' => 30000,
                'image' => '/hero/hr2.png',
                'stock' => 30,
                'rating' => 4.7,
                'reviews_count' => 18,
                'badge' => 'new',
                'is_active' => true,
                'is_featured' => true,
            ],
            [
                'category_id' => 3, // Dessert
                'name' => 'MatoBea Jelly Cups',
                'slug' => 'matobea-jelly-cups',
                'description' => 'A smooth, refreshing jelly made from sugarcane essence and infused with tender matoa bits. Light, naturally sweet, and perfect as a cooling tropical treat.',
                'price' => 25000,
                'discount_price' => null,
                'image' => '/hero/hr3.png',
                'stock' => 100,
                'rating' => 4.9,
                'reviews_count' => 42,
                'badge' => 'popular',
                'is_active' => true,
                'is_featured' => true,
            ],
            [
                'category_id' => 2, // Drink
                'name' => 'Matoa Juice',
                'slug' => 'matoa-juice',
                'description' => 'Pure matoa juice with no added sugar. Experience the natural taste of Indonesia\'s tropical fruit.',
                'price' => 30000,
                'discount_price' => null,
                'image' => '/hero/hr4.png',
                'stock' => 45,
                'rating' => 4.6,
                'reviews_count' => 15,
                'badge' => null,
                'is_active' => true,
                'is_featured' => false,
            ],
            [
                'category_id' => 5, // Syrup
                'name' => 'Sugarcane Syrup',
                'slug' => 'sugarcane-syrup',
                'description' => 'Premium natural sugarcane syrup. Perfect for sweetening beverages or as a pancake topping.',
                'price' => 40000,
                'discount_price' => null,
                'image' => '/hero/hr5.png',
                'stock' => 60,
                'rating' => 4.8,
                'reviews_count' => 28,
                'badge' => 'organic',
                'is_active' => true,
                'is_featured' => true,
            ],
            [
                'category_id' => 4, // Snack
                'name' => 'Matoa Chips',
                'slug' => 'matoa-chips',
                'description' => 'Crispy matoa chips with natural flavor. A healthy snack option for any time of day.',
                'price' => 28000,
                'discount_price' => 25000,
                'image' => '/hero/hr6.png',
                'stock' => 80,
                'rating' => 4.5,
                'reviews_count' => 32,
                'badge' => null,
                'is_active' => true,
                'is_featured' => false,
            ],
        ];

        foreach ($products as $product) {
            Product::create($product);
        }
    }
}

// database/seeders/PromoCodeSeeder.php
class PromoCodeSeeder extends Seeder
{
    public function run()
    {
        $promoCodes = [
            [
                'code' => 'MATOBEA10',
                'type' => 'percentage',
                'value' => 10,
                'min_purchase' => 50000,
                'usage_limit' => 100,
                'used_count' => 0,
                'valid_from' => now(),
                'valid_until' => now()->addMonths(3),
                'is_active' => true,
            ],
            [
                'code' => 'WELCOME20',
                'type' => 'percentage',
                'value' => 20,
                'min_purchase' => 100000,
                'usage_limit' => 50,
                'used_count' => 0,
                'valid_from' => now(),
                'valid_until' => now()->addMonth(),
                'is_active' => true,
            ],
            [
                'code' => 'FREESHIP',
                'type' => 'fixed',
                'value' => 15000,
                'min_purchase' => 75000,
                'usage_limit' => 200,
                'used_count' => 0,
                'valid_from' => now(),
                'valid_until' => now()->addMonths(6),
                'is_active' => true,
            ],
        ];

        foreach ($promoCodes as $promoCode) {
            PromoCode::create($promoCode);
        }
    }
}