<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Verzoek van een bezoeker om één keer een e-mail te krijgen zodra een uitverkocht product (of variant) weer leverbaar is. */
class StockAlert extends Model
{
    public $timestamps = false;

    protected $fillable = ['product_id', 'variant_id', 'email', 'lang'];

    protected function casts(): array
    {
        return ['created_at' => 'datetime'];
    }
}
