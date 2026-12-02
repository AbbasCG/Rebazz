<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductReview extends Model
{
    protected $fillable = ['product_id', 'order_id', 'name', 'rating', 'title', 'body', 'lang', 'status', 'hidden_reason'];

    protected function casts(): array
    {
        return ['rating' => 'integer'];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /** Vorm voor de winkel: geen e-mailadres, geen bestelnummer. */
    public function toPublic(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'rating' => $this->rating,
            'title' => $this->title,
            'body' => $this->body,
            'date' => $this->created_at?->toDateString(),
            'verified' => true,
        ];
    }
}
