<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Geverifieerde beoordelingen: alleen van klanten met een afgeleverde bestelling, per bestelling en product één keer. */
    public function up(): void
    {
        Schema::create('product_reviews', function (Blueprint $t) {
            $t->id();
            $t->string('product_id', 40)->index();
            $t->foreignId('order_id')->constrained()->cascadeOnDelete();
            $t->string('name', 60);                              // alleen een voornaam of bijnaam; wordt getoond
            $t->unsignedTinyInteger('rating');                   // 1 t/m 5
            $t->string('title', 120)->nullable();
            $t->text('body');
            $t->string('lang', 5)->default('nl');
            $t->string('status', 12)->default('published')->index(); // published | pending | hidden
            $t->string('hidden_reason', 200)->nullable();        // alleen bij onwettige of kwetsende inhoud; nooit vanwege de score
            $t->timestamps();
            $t->unique(['order_id', 'product_id']);
        });

        Schema::table('orders', function (Blueprint $t) {
            $t->string('review_token_hash', 64)->nullable();     // sha256 van de code in de uitnodigingsmail
            $t->timestamp('review_request_sent_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $t) {
            $t->dropColumn(['review_token_hash', 'review_request_sent_at']);
        });
        Schema::dropIfExists('product_reviews');
    }
};
