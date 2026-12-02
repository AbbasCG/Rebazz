<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Product;
use App\Models\ProductReview;
use App\Services\ReviewService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Geverifieerde beoordelingen: openbaar lezen, schrijven met de code uit de uitnodigingsmail, en beheer (verbergen bij onwettige of kwetsende inhoud). */
class ReviewController extends Controller
{
    public function __construct(private ReviewService $reviews) {}

    /** Gepubliceerde beoordelingen van een product, met gemiddelde en verdeling per ster. */
    public function index(Request $request, Product $product): JsonResponse
    {
        $page = ProductReview::where('product_id', $product->id)->where('status', 'published')->latest('id')->paginate(10);

        return response()->json([
            'summary' => $this->reviews->summary($product->id),
            'reviews' => collect($page->items())->map->toPublic()->values(),
            'hasMore' => $page->hasMorePages(),
            'moderated' => $this->reviews->moderated(),
        ]);
    }

    private function orderFromToken(Request $request): ?Order
    {
        $order = Order::where('order_no', (string) ($request->input('order_no') ?? $request->query('order_no')))->first();
        $token = (string) ($request->input('token') ?? $request->query('token'));

        return $order && $this->reviews->tokenMatches($order, $token) ? $order : null;
    }

    /** Welke producten van de bestelling kunnen nog worden beoordeeld? Eén antwoord voor alle fouten, zodat bestelnummers niet te raden zijn. */
    public function order(Request $request): JsonResponse
    {
        $order = $this->orderFromToken($request);
        if (! $order || ! $this->reviews->eligible($order)) {
            return response()->json(['error' => 'invalid'], 404);
        }

        return response()->json(['items' => $this->reviews->pendingItems($order), 'moderated' => $this->reviews->moderated()]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'order_no' => 'required|string|max:40',
            'token' => 'required|string|max:80',
            'product_id' => 'required|string|max:40',
            'rating' => 'required|integer|min:1|max:5',
            'title' => 'nullable|string|max:120',
            'body' => 'required|string|min:10|max:2000',
            'name' => 'required|string|min:2|max:60',
        ]);
        $order = $this->orderFromToken($request);
        if (! $order || ! $this->reviews->eligible($order)) {
            return response()->json(['error' => 'invalid'], 404);
        }
        if (! collect($this->reviews->pendingItems($order))->contains('id', $data['product_id'])) {
            return response()->json(['error' => 'already_reviewed'], 409);
        }
        $status = $this->reviews->moderated() ? 'pending' : 'published';
        $review = ProductReview::create([
            'product_id' => $data['product_id'], 'order_id' => $order->id, 'name' => trim($data['name']), 'rating' => $data['rating'],
            'title' => isset($data['title']) ? trim($data['title']) : null, 'body' => trim($data['body']), 'lang' => $order->lang ?: 'nl', 'status' => $status,
        ]);
        if ($status === 'published') {
            $this->reviews->recalc($review->product_id);
        }

        return response()->json(['ok' => true, 'status' => $status, 'remaining' => count($this->reviews->pendingItems($order))], 201);
    }

    /* ---------- Beheer ---------- */

    public function adminIndex(Request $request): JsonResponse
    {
        $q = ProductReview::with('order:id,order_no,email')->latest('id');
        if (in_array($request->query('status'), ['published', 'pending', 'hidden'], true)) {
            $q->where('status', $request->query('status'));
        }
        $page = $q->paginate(25);
        $names = Product::whereIn('id', collect($page->items())->pluck('product_id')->unique())->pluck('name', 'id');

        return response()->json([
            'reviews' => collect($page->items())->map(fn (ProductReview $r) => [
                'id' => $r->id, 'productId' => $r->product_id, 'product' => $names[$r->product_id] ?? $r->product_id, 'orderNo' => $r->order?->order_no,
                'name' => $r->name, 'rating' => $r->rating, 'title' => $r->title, 'body' => $r->body, 'status' => $r->status,
                'hiddenReason' => $r->hidden_reason, 'date' => $r->created_at?->toDateTimeString(),
            ])->values(),
            'hasMore' => $page->hasMorePages(),
            'page' => $page->currentPage(),
            'counts' => ProductReview::selectRaw('status, count(*) as n')->groupBy('status')->pluck('n', 'status'),
            'moderated' => $this->reviews->moderated(),
            'requests' => $this->reviews->requestsEnabled(),
        ]);
    }

    /** Publiceren of verbergen. Verbergen vraagt om een reden: alleen onwettige of kwetsende inhoud, nooit een lage score. */
    public function adminUpdate(Request $request, ProductReview $review): JsonResponse
    {
        $data = $request->validate(['status' => 'required|in:published,hidden', 'hidden_reason' => 'nullable|string|max:200']);
        if ($data['status'] === 'hidden' && trim((string) ($data['hidden_reason'] ?? '')) === '') {
            return response()->json(['message' => 'Geef een reden: alleen onwettige of kwetsende inhoud mag worden verborgen, nooit een beoordeling vanwege de score.'], 422);
        }
        $review->update(['status' => $data['status'], 'hidden_reason' => $data['status'] === 'hidden' ? trim((string) $data['hidden_reason']) : null]);
        $this->reviews->recalc($review->product_id);

        return response()->json(['ok' => true, 'status' => $review->status]);
    }
}
