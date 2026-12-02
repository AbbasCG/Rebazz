<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Eén prijs van een product en het moment waarop die ging gelden. */
class ProductPriceChange extends Model
{
    public $timestamps = false;

    protected $fillable = ['product_id', 'price', 'started_at'];

    protected function casts(): array
    {
        return ['price' => 'float', 'started_at' => 'datetime'];
    }
}
