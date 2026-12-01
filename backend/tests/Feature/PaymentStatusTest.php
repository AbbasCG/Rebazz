<?php

namespace Tests\Feature;

use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Tests\TestCase;

/** De winkel meldt vooraf of betalen kan, zodat klanten niet pas na het klikken een foutmelding zien. */
class PaymentStatusTest extends TestCase
{
    use RefreshDatabase;

    public function test_catalog_says_payments_are_unavailable_until_stripe_is_configured(): void
    {
        $this->seed(DatabaseSeeder::class);
        config(['shop.stripe.secret' => '']);
        Cache::forget('shop.catalog');
        $this->getJson('/api/catalog')->assertOk()->assertJsonPath('payments', false);

        // Checkout zelf blijft ook weigeren met een duidelijke melding.
        $this->postJson('/api/checkout', ['items' => [['id' => 'p1', 'qty' => 1]], 'country' => 'NL', 'lang' => 'nl'])->assertStatus(503)->assertJsonPath('error', 'payment_unavailable');

        config(['shop.stripe.secret' => 'sk_test_voorbeeld']);
        Cache::forget('shop.catalog');
        $this->getJson('/api/catalog')->assertOk()->assertJsonPath('payments', true);
    }
}
