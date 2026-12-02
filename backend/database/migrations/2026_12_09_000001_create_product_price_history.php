<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Prijsgeschiedenis per product: nodig voor de "laagste prijs van de afgelopen 30 dagen" bij een prijsverlaging (Omnibus-richtlijn). */
    public function up(): void
    {
        Schema::create('product_price_changes', function (Blueprint $t) {
            $t->id();
            $t->string('product_id', 40)->index();
            $t->decimal('price', 10, 2);
            $t->timestamp('started_at')->index();      // vanaf dit moment gold deze prijs
        });

        // Bestaande producten: de huidige prijs geldt sinds het aanmaken (eerdere prijzen zijn niet bekend).
        foreach (DB::table('products')->get(['id', 'price', 'created_at']) as $p) {
            DB::table('product_price_changes')->insert(['product_id' => $p->id, 'price' => $p->price, 'started_at' => $p->created_at ?? now()]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('product_price_changes');
    }
};
