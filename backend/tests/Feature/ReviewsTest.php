<?php

namespace Tests\Feature;

use App\Mail\ReviewRequestMail;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductReview;
use App\Services\ReviewService;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

/** Geverifieerde beoordelingen: uitnodiging na aflevering, schrijven met de code uit de mail, gemiddelde bij het product en beheer. */
class ReviewsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
        config(['mail.default' => 'smtp']); // zodat de uitnodiging "verstuurd" wordt; Mail::fake onderschept hem
        Mail::fake();
    }

    private function order(string $no, array $extra = []): Order
    {
        $o = Order::create($extra + [
            'order_no' => $no, 'stripe_session_id' => 'cs_'.$no, 'payment_intent_id' => 'pi_'.$no, 'status' => 'paid', 'customer_name' => 'Anna',
            'email' => 'anna@example.nl', 'country' => 'NL', 'lang' => 'nl', 'subtotal' => 80, 'total' => 80, 'paid_at' => now()->subDays(12), 'step' => 4,
            'delivered_at' => now()->subDays(8),
        ]);
        $o->items()->create(['product_id' => 'p1', 'sku' => 'RB-1', 'name' => 'Aura', 'price' => 80, 'qty' => 1]);

        return $o;
    }

    /** Verstuurt de uitnodiging en geeft de code uit de link terug. */
    private function invite(Order $o): string
    {
        $token = '';
        Mail::assertNothingSent();
        $this->assertSame(1, app(ReviewService::class)->sendDueRequests());
        Mail::assertSent(ReviewRequestMail::class, function ($m) use (&$token) {
            parse_str((string) parse_url($m->url, PHP_URL_QUERY), $q);
            $token = $q['t'];

            return true;
        });

        return $token;
    }

    public function test_invitation_goes_out_once_a_week_after_delivery_and_not_for_recent_unpaid_or_disabled(): void
    {
        $this->order('RB-A', ['delivered_at' => now()->subDays(3)]);                     // te recent
        $this->order('RB-B', ['status' => 'refunded']);                                    // terugbetaald
        $this->order('RB-C', ['delivered_at' => null, 'step' => 2]);                       // nog niet afgeleverd
        $ok = $this->order('RB-D');
        $token = $this->invite($ok);
        $this->assertSame(40, strlen($token));
        $this->assertNotNull($ok->fresh()->review_request_sent_at);
        $this->assertNotSame($token, $ok->fresh()->review_token_hash);                      // alleen de hash staat in de database
        $this->assertSame(0, app(ReviewService::class)->sendDueRequests());                // niet nog eens

        config(['shop.reviews.requests' => false]);
        $this->order('RB-E');
        $this->assertSame(0, app(ReviewService::class)->sendDueRequests());
    }

    public function test_review_requires_the_code_and_a_delivered_paid_order_and_works_once_per_product(): void
    {
        $o = $this->order('RB-D');
        $token = $this->invite($o);
        $body = ['order_no' => 'RB-D', 'token' => $token, 'product_id' => 'p1', 'rating' => 4, 'title' => 'Prima', 'body' => 'Klinkt goed en zit prettig.', 'name' => 'Anna'];

        $this->postJson('/api/reviews', ['token' => 'fout'] + $body)->assertStatus(404);
        $this->postJson('/api/reviews', ['order_no' => 'RB-ONBEKEND'] + $body)->assertStatus(404);
        $this->postJson('/api/reviews', ['rating' => 6] + $body)->assertStatus(422);
        $this->postJson('/api/reviews', ['body' => 'kort'] + $body)->assertStatus(422);
        $this->getJson('/api/reviews/order?order_no=RB-D&token='.$token)->assertOk()->assertJsonPath('items.0.id', 'p1');

        $this->postJson('/api/reviews', $body)->assertStatus(201)->assertJsonPath('status', 'published')->assertJsonPath('remaining', 0);
        $this->postJson('/api/reviews', $body)->assertStatus(409);                          // één per bestelling en product
        $this->getJson('/api/reviews/order?order_no=RB-D&token='.$token)->assertOk()->assertJsonCount(0, 'items');

        $o->update(['status' => 'refunded']);
        $this->getJson('/api/reviews/order?order_no=RB-D&token='.$token)->assertStatus(404);
    }

    public function test_published_reviews_feed_the_product_average_and_public_list_hides_private_data(): void
    {
        foreach ([[5, 'RB-9001'], [3, 'RB-9002'], [5, 'RB-9003']] as [$stars, $no]) {
            $o = $this->order($no);
            $token = $this->invite($o);
            Mail::fake();
            $this->postJson('/api/reviews', ['order_no' => $no, 'token' => $token, 'product_id' => 'p1', 'rating' => $stars, 'body' => 'Een eerlijke beoordeling, nummer '.substr($no, -1), 'name' => 'Klant '.substr($no, -1)])->assertStatus(201);
        }
        $p = Product::find('p1');
        $this->assertSame(3, $p->reviews_count);
        $this->assertEqualsWithDelta(4.33, $p->rating, 0.01);

        $res = $this->getJson('/api/products/p1/reviews')->assertOk();
        $res->assertJsonPath('summary.count', 3)->assertJsonPath('summary.histogram.5', 2)->assertJsonPath('summary.histogram.3', 1);
        $this->assertCount(3, $res->json('reviews'));
        $this->assertStringNotContainsString('anna@example.nl', $res->getContent());
        $this->assertStringNotContainsString('RB-900', $res->getContent());
        $this->assertTrue($res->json('reviews.0.verified'));
    }

    public function test_moderation_mode_holds_new_reviews_until_published_and_hiding_needs_a_reason(): void
    {
        config(['shop.reviews.moderation' => true]);
        $o = $this->order('RB-M');
        $token = $this->invite($o);
        $this->postJson('/api/reviews', ['order_no' => 'RB-M', 'token' => $token, 'product_id' => 'p1', 'rating' => 1, 'body' => 'Helaas niet goed.', 'name' => 'Piet'])->assertStatus(201)->assertJsonPath('status', 'pending');
        $this->getJson('/api/products/p1/reviews')->assertJsonPath('summary.count', 0);

        $admin = ['Authorization' => 'Bearer '.$this->postJson('/api/admin/login', ['password' => 'test-wachtwoord-123'])->assertOk()->json('token')];
        $id = ProductReview::first()->id;
        $this->getJson('/api/admin/reviews', $admin)->assertOk()->assertJsonPath('reviews.0.status', 'pending')->assertJsonPath('reviews.0.orderNo', 'RB-M');
        $this->patchJson('/api/admin/reviews/'.$id, ['status' => 'published'], $admin)->assertOk();
        $this->getJson('/api/products/p1/reviews')->assertJsonPath('summary.count', 1)->assertJsonPath('summary.histogram.1', 1);
        $this->assertSame(1, Product::find('p1')->reviews_count);

        $this->patchJson('/api/admin/reviews/'.$id, ['status' => 'hidden'], $admin)->assertStatus(422);          // reden verplicht
        $this->patchJson('/api/admin/reviews/'.$id, ['status' => 'hidden', 'hidden_reason' => 'Scheldwoorden'], $admin)->assertOk();
        $this->getJson('/api/products/p1/reviews')->assertJsonPath('summary.count', 0);
        $this->assertSame(0, Product::find('p1')->reviews_count);
    }

    public function test_review_endpoints_are_not_open_to_the_public_admin_routes(): void
    {
        $this->getJson('/api/admin/reviews')->assertStatus(401);
        $this->patchJson('/api/admin/reviews/1', ['status' => 'published'])->assertStatus(401);
    }
}
