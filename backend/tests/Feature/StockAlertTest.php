<?php

namespace Tests\Feature;

use App\Mail\StockAlertMail;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\StockAlert;
use App\Services\PrivacyService;
use App\Services\StockAlertService;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

/** "Mail mij als het weer op voorraad is": alleen voor uitverkochte producten, één melding, daarna wissen. */
class StockAlertTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
        config(['mail.default' => 'smtp']);
        Mail::fake();
        Product::where('id', 'p2')->update(['track_stock' => true, 'stock' => 0]);
    }

    private function ask(string $email = 'Klant@Example.com', string $id = 'p2', ?int $variant = null)
    {
        return $this->postJson('/api/stock-alerts', ['product_id' => $id, 'variant_id' => $variant, 'email' => $email, 'lang' => 'nl']);
    }

    public function test_request_is_stored_once_per_address_for_a_sold_out_product(): void
    {
        $this->ask()->assertOk()->assertJson(['ok' => true]);
        $this->ask('klant@example.com')->assertOk();
        $this->assertSame(1, StockAlert::count());
        $this->assertSame('klant@example.com', StockAlert::first()->email);
    }

    public function test_no_request_is_stored_for_available_or_unknown_products_and_the_answer_does_not_reveal_it(): void
    {
        $this->ask('a@example.com', 'p6')->assertOk()->assertJson(['ok' => true]);   // p6 is leverbaar (geen voorraadbeheer)
        $this->ask('a@example.com', 'bestaat-niet')->assertOk()->assertJson(['ok' => true]);
        $this->assertSame(0, StockAlert::count());
        $this->postJson('/api/stock-alerts', ['product_id' => 'p2', 'email' => 'geen-adres'])->assertStatus(422);
    }

    public function test_mail_is_sent_once_when_back_in_stock_and_the_row_is_deleted(): void
    {
        $this->ask();
        $svc = app(StockAlertService::class);
        $this->assertSame(0, $svc->sendDue());                       // nog uitverkocht
        Mail::assertNothingSent();
        Product::where('id', 'p2')->update(['stock' => 5]);
        $this->assertSame(1, $svc->sendDue());
        Mail::assertSent(StockAlertMail::class, 1);
        $this->assertSame(0, StockAlert::count());
        $this->assertSame(0, $svc->sendDue());                       // geen tweede mail
        Mail::assertSent(StockAlertMail::class, 1);
    }

    public function test_variant_requests_follow_that_variant_only(): void
    {
        $v = ProductVariant::create(['product_id' => 'p2', 'label' => 'Zwart', 'values' => ['Kleur' => 'Zwart'], 'price' => 10, 'cost' => 4, 'stock' => 0, 'position' => 0]);
        $w = ProductVariant::create(['product_id' => 'p2', 'label' => 'Wit', 'values' => ['Kleur' => 'Wit'], 'price' => 10, 'cost' => 4, 'stock' => 0, 'position' => 1]);
        $this->ask('v@example.com', 'p2', $v->id)->assertOk();
        $this->assertSame(1, StockAlert::count());
        $w->update(['stock' => 3]);                                  // een andere variant: geen mail
        $this->assertSame(0, app(StockAlertService::class)->sendDue());
        $v->update(['stock' => 2]);
        $this->assertSame(1, app(StockAlertService::class)->sendDue());
    }

    public function test_requests_stay_when_mail_is_not_configured_and_privacy_erase_and_retention_remove_them(): void
    {
        $this->ask();
        Product::where('id', 'p2')->update(['stock' => 5]);
        config(['mail.default' => 'log']);
        $this->assertSame(0, app(StockAlertService::class)->sendDue());
        $this->assertSame(1, StockAlert::count());
        app(PrivacyService::class)->erase('klant@example.com');
        $this->assertSame(0, StockAlert::count());

        (new StockAlert)->forceFill(['product_id' => 'p2', 'email' => 'oud@example.com', 'lang' => 'nl', 'created_at' => now()->subDays(181)])->save();
        StockAlert::create(['product_id' => 'p2', 'email' => 'nieuw@example.com', 'lang' => 'nl']);
        $this->assertSame(1, app(StockAlertService::class)->prune());
        $this->assertSame(1, StockAlert::count());
    }
}
