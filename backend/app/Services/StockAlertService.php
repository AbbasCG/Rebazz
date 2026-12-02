<?php

namespace App\Services;

use App\Mail\StockAlertMail;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\StockAlert;

/** "Mail mij als het weer op voorraad is": verzoeken vastleggen en, zodra het product weer leverbaar is, één keer mailen en de regel wissen. */
class StockAlertService
{
    /** Is het product (of de gekozen variant) nu leverbaar? */
    public function available(Product $p, ?int $variantId): bool
    {
        if ($p->status !== 'active') {
            return false;
        }
        if (! $p->track_stock) {
            return true;
        }
        if ($variantId) {
            $v = ProductVariant::where('product_id', $p->id)->whereKey($variantId)->first();

            return $v !== null && $v->stock > 0;
        }
        $variants = ProductVariant::where('product_id', $p->id)->get();

        return $variants->isNotEmpty() ? $variants->contains(fn ($v) => $v->stock > 0) : $p->stock > 0;
    }

    /** Legt het verzoek vast; alleen voor iets dat nu echt uitverkocht is. Geeft terug of er een verzoek is vastgelegd. */
    public function subscribe(Product $p, ?int $variantId, string $email, string $lang): bool
    {
        if ($variantId && ! ProductVariant::where('product_id', $p->id)->whereKey($variantId)->exists()) {
            return false;
        }
        if ($this->available($p, $variantId)) {
            return false;
        }
        StockAlert::firstOrCreate(['product_id' => $p->id, 'variant_id' => $variantId, 'email' => strtolower($email)], ['lang' => $lang]);

        return true;
    }

    /** Mailt alle verzoeken waarvan het product weer leverbaar is en wist ze daarna. Zonder werkende mail blijven ze staan. */
    public function sendDue(): int
    {
        if (! StockAlertMail::enabled()) {
            return 0;
        }
        $sent = 0;
        $origin = rtrim((string) config('shop.frontend_url'), '/');
        StockAlert::orderBy('id')->chunkById(100, function ($alerts) use (&$sent, $origin) {
            foreach ($alerts as $a) {
                $p = Product::find($a->product_id);
                if (! $p) {
                    $a->delete();

                    continue;
                }
                if (! $this->available($p, $a->variant_id)) {
                    continue;
                }
                $slug = \Illuminate\Support\Str::slug($p->name);
                $url = $origin.'/product/'.rawurlencode($p->id).($slug ? '/'.$slug : '');
                if (StockAlertMail::sendFor($a, $p->name, $url)) {
                    $a->delete();
                    $sent++;
                }
            }
        });

        return $sent;
    }

    /** Verzoeken die na een half jaar nog niet zijn ingelost, verwijderen wij (opslagbeperking). */
    public function prune(): int
    {
        return StockAlert::where('created_at', '<', now()->subDays(180))->delete();
    }
}
