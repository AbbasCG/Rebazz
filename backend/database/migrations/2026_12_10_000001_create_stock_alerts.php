<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** "Mail mij als het weer op voorraad is": één eenmalige melding per verzoek; de regel wordt na het mailen verwijderd. */
    public function up(): void
    {
        Schema::create('stock_alerts', function (Blueprint $t) {
            $t->id();
            $t->string('product_id', 40)->index();
            $t->unsignedBigInteger('variant_id')->nullable();
            $t->string('email', 200);
            $t->string('lang', 5)->default('nl');
            $t->timestamp('created_at')->useCurrent();
            $t->unique(['product_id', 'variant_id', 'email']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stock_alerts');
    }
};
