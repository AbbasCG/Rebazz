<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Services\StockAlertService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** "Mail mij als het weer op voorraad is": openbaar, zonder account; het antwoord is altijd hetzelfde. */
class StockAlertController extends Controller
{
    public function store(Request $request, StockAlertService $alerts): JsonResponse
    {
        $d = $request->validate([
            'product_id' => ['required', 'string', 'max:40'],
            'variant_id' => ['nullable', 'integer'],
            'email' => ['required', 'email:rfc', 'max:200'],
            'lang' => ['nullable', 'string', 'max:5'],
        ]);
        $product = Product::active()->find($d['product_id']);
        if ($product) {
            $alerts->subscribe($product, $d['variant_id'] ?? null, $d['email'], substr($d['lang'] ?? 'nl', 0, 2));
        }

        return response()->json(['ok' => true]);
    }
}
