<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class PromoCodeController extends Controller
{
    public function validateprom(Request $request)
    {
        $request->validateprom([
            'code' => 'required|string',
            'subtotal' => 'required|numeric|min:0',
        ]);

        $promoCode = PromoCode::where('code', strtoupper($request->code))->first();

        if (!$promoCode) {
            return response()->json([
                'valid' => false,
                'message' => 'Invalid promo code',
            ], 404);
        }

        if (!$promoCode->isValid($request->subtotal)) {
            return response()->json([
                'valid' => false,
                'message' => 'Promo code is not valid or has expired',
            ], 400);
        }

        $discount = $promoCode->calculateDiscount($request->subtotal);

        return response()->json([
            'valid' => true,
            'message' => 'Promo code applied successfully',
            'discount' => $discount,
            'code' => $promoCode->code,
            'type' => $promoCode->type,
            'value' => $promoCode->value,
        ]);
    }
}
