<?php

namespace App\Services;

use App\Mail\ReviewRequestMail;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductReview;
use Illuminate\Support\Str;

/** Geverifieerde beoordelingen: uitnodiging na aflevering, controle van de code, en het bijwerken van het gemiddelde bij het product. */
class ReviewService
{
    public function requestsEnabled(): bool
    {
        return (bool) config('shop.reviews.requests');
    }

    /** Nieuwe beoordelingen eerst controleren? Standaard niet: alle echte beoordelingen verschijnen, ook kritische. */
    public function moderated(): bool
    {
        return (bool) config('shop.reviews.moderation');
    }

    public function tokenMatches(Order $order, string $token): bool
    {
        return $order->review_token_hash !== null && $token !== '' && hash_equals($order->review_token_hash, hash('sha256', $token));
    }

    /** Kan er voor deze bestelling een beoordeling worden geschreven? Alleen betaald, afgeleverd en niet terugbetaald of geanonimiseerd. */
    public function eligible(Order $order): bool
    {
        return $order->status === 'paid' && $order->delivered_at !== null && $order->anonymized_at === null;
    }

    /** Producten van de bestelling die nog geen beoordeling hebben. @return array<int, array{id:string,name:string,image:?string}> */
    public function pendingItems(Order $order): array
    {
        $done = ProductReview::where('order_id', $order->id)->pluck('product_id')->all();
        $out = [];
        foreach ($order->items()->whereNotNull('product_id')->get() as $item) {
            if (in_array($item->product_id, $done, true) || isset($out[$item->product_id])) {
                continue;
            }
            $p = Product::find($item->product_id);
            $out[$item->product_id] = ['id' => $item->product_id, 'name' => $p?->name ?? $item->name, 'image' => $p?->image];
        }

        return array_values($out);
    }

    /** Maakt een nieuwe code, bewaart alleen de hash en geeft de link terug die in de mail komt. */
    public function inviteUrl(Order $order): string
    {
        $token = Str::random(40);
        $order->forceFill(['review_token_hash' => hash('sha256', $token)])->save();

        return rtrim((string) config('shop.frontend_url'), '/').'/beoordelen?o='.rawurlencode($order->order_no).'&t='.$token;
    }

    /** Verstuurt de uitnodigingen: bestellingen die $delayDays dagen geleden zijn afgeleverd, één keer per bestelling. */
    public function sendDueRequests(): int
    {
        if (! $this->requestsEnabled()) {
            return 0;
        }
        $delay = max(1, (int) config('shop.reviews.delay_days'));
        $sent = 0;
        Order::where('status', 'paid')->whereNull('review_request_sent_at')->whereNull('anonymized_at')
            ->whereNotNull('delivered_at')->where('delivered_at', '<=', now()->subDays($delay))->where('delivered_at', '>', now()->subDays(60))
            ->whereNotNull('email')->where('email', '!=', '')
            ->each(function (Order $o) use (&$sent) {
                if ($this->pendingItems($o) === []) {
                    $o->forceFill(['review_request_sent_at' => now()])->save();

                    return;
                }
                if (ReviewRequestMail::sendFor($o, $this->inviteUrl($o))) {
                    $o->forceFill(['review_request_sent_at' => now()])->save();
                    $sent++;
                }
            });

        return $sent;
    }

    /** Gemiddelde en aantal van een product volgen de gepubliceerde beoordelingen (zodra er echte beoordelingen zijn). */
    public function recalc(string $productId): void
    {
        $q = ProductReview::where('product_id', $productId)->where('status', 'published');
        $count = (clone $q)->count();
        Product::where('id', $productId)->update(['rating' => $count ? round((float) $q->avg('rating'), 2) : 0, 'reviews_count' => $count]);
    }

    /** @return array{average:float,count:int,histogram:array<int,int>} */
    public function summary(string $productId): array
    {
        $rows = ProductReview::where('product_id', $productId)->where('status', 'published')
            ->selectRaw('rating, count(*) as n')->groupBy('rating')->pluck('n', 'rating')->all();
        $hist = [];
        $total = 0;
        $sum = 0;
        foreach ([5, 4, 3, 2, 1] as $star) {
            $hist[$star] = (int) ($rows[$star] ?? 0);
            $total += $hist[$star];
            $sum += $star * $hist[$star];
        }

        return ['average' => $total ? round($sum / $total, 2) : 0.0, 'count' => $total, 'histogram' => $hist];
    }
}
