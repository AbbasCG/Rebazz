<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Support\Str;

/** Dynamische sitemap: homepage, informatie- en juridische pagina's en alle actieve producten. */
class SitemapController extends Controller
{
    public function __invoke()
    {
        $origin = rtrim((string) config('shop.frontend_url'), '/');
        $esc = fn (string $s) => htmlspecialchars($s, ENT_XML1 | ENT_QUOTES, 'UTF-8');
        $urls = [
            ['loc' => $origin.'/', 'freq' => 'weekly', 'prio' => '1.0', 'mod' => null],
        ];
        foreach (['collectie' => '0.9', 'zo-werkt-het' => '0.6', 'over-ons' => '0.5', 'contact' => '0.5', 'faq' => '0.5', 'verzending' => '0.4', 'retourneren' => '0.4', 'herroeping' => '0.3', 'voorwaarden' => '0.3', 'privacy' => '0.3', 'cookies' => '0.3'] as $slug => $prio) {
            $urls[] = ['loc' => $origin.'/'.$slug, 'freq' => 'yearly', 'prio' => $prio, 'mod' => null];
        }
        // Eén pagina per categorie met actieve producten (/collectie/<categorie>).
        foreach (Product::active()->distinct()->pluck('category')->filter()->map(fn ($c) => Str::slug($c))->filter()->unique() as $categorySlug) {
            $urls[] = ['loc' => $origin.'/collectie/'.$categorySlug, 'freq' => 'weekly', 'prio' => '0.7', 'mod' => null];
        }
        foreach (Product::active()->orderBy('created_at')->orderBy('id')->get() as $p) {
            $slug = Str::slug($p->name);
            $urls[] = ['loc' => $origin.'/product/'.rawurlencode($p->id).($slug ? '/'.$slug : ''), 'freq' => 'weekly', 'prio' => '0.8', 'mod' => $p->updated_at?->toDateString()];
        }
        $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n".'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n";
        foreach ($urls as $u) {
            $xml .= '  <url><loc>'.$esc($u['loc']).'</loc>'.($u['mod'] ? '<lastmod>'.$u['mod'].'</lastmod>' : '').'<changefreq>'.$u['freq'].'</changefreq><priority>'.$u['prio'].'</priority></url>'."\n";
        }

        return response($xml.'</urlset>'."\n", 200, ['Content-Type' => 'application/xml; charset=UTF-8']);
    }
}
