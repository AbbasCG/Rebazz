<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\ProductPriceChange;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** Omnibus: bij een prijsverlaging toont de winkel de laagste prijs van de 30 dagen vóór die verlaging. */
class PriceHistoryTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    private function ref(string $id): ?float
    {
        return Product::with('priceHistory')->find($id)->priceReference();
    }

    public function test_every_price_change_is_recorded_once_and_unchanged_saves_are_not(): void
    {
        $p = Product::find('p6');
        $count = ProductPriceChange::where('product_id', 'p6')->count();
        $this->assertGreaterThanOrEqual(1, $count);

        $p->update(['name' => 'Andere naam']);                         // prijs niet gewijzigd
        $this->assertSame($count, ProductPriceChange::where('product_id', 'p6')->count());
        $p->update(['price' => $p->price + 5]);
        $this->assertSame($count + 1, ProductPriceChange::where('product_id', 'p6')->count());
    }

    public function test_reference_is_the_lowest_price_of_the_30_days_before_the_reduction_and_only_after_a_decrease(): void
    {
        ProductPriceChange::where('product_id', 'p6')->delete();
        $set = fn (float $price, string $when) => ProductPriceChange::create(['product_id' => 'p6', 'price' => $price, 'started_at' => $when]);
        $this->assertNull($this->ref('p6'));                           // geen geschiedenis

        $set(50, now()->subDays(100)->toDateTimeString());
        $this->assertNull($this->ref('p6'));                           // één prijs: geen verlaging
        $set(60, now()->subDays(20)->toDateTimeString());              // verhoging
        $this->assertNull($this->ref('p6'));
        $set(45, now()->subDays(2)->toDateTimeString());               // verlaging 2 dagen geleden
        // De 30 dagen vóór de verlaging: 18 dagen € 60 en daarvoor € 50 (het venster begint 32 dagen geleden): laagste = 50.
        $this->assertSame(50.0, $this->ref('p6'));

        $set(55, now()->subDay()->toDateTimeString());                 // daarna weer een verhoging
        $this->assertNull($this->ref('p6'));
    }

    public function test_prices_older_than_the_30_day_window_do_not_count(): void
    {
        ProductPriceChange::where('product_id', 'p6')->delete();
        foreach ([[10, 200], [70, 60], [65, 1]] as [$price, $daysAgo]) {
            ProductPriceChange::create(['product_id' => 'p6', 'price' => $price, 'started_at' => now()->subDays($daysAgo)->toDateTimeString()]);
        }
        // Verlaging (70 -> 65) 1 dag geleden: venster = 31 dagen geleden t/m nu; de prijs € 10 eindigde 60 dagen geleden en telt niet mee.
        $this->assertSame(70.0, $this->ref('p6'));
    }

    public function test_catalog_api_exposes_the_reference_and_null_without_a_reduction(): void
    {
        ProductPriceChange::where('product_id', 'p6')->delete();
        ProductPriceChange::create(['product_id' => 'p6', 'price' => 60, 'started_at' => now()->subDays(40)->toDateTimeString()]);
        ProductPriceChange::create(['product_id' => 'p6', 'price' => 45, 'started_at' => now()->subDay()->toDateTimeString()]);
        \Illuminate\Support\Facades\Cache::forget('shop.catalog');
        $res = $this->getJson('/api/catalog')->assertOk();
        $byId = collect($res->json('products'))->keyBy('id');
        $this->assertSame(60, (int) $byId['p6']['priceRef']);
        $this->assertNull($byId['p2']['priceRef']);
    }
}
