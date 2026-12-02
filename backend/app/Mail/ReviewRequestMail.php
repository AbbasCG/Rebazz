<?php

namespace App\Mail;

use App\Models\Order;
use App\Models\Setting;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

/** Eénmalige uitnodiging om een bestelling te beoordelen, een week na aflevering. Geen reclame; alleen een link naar het beoordelingsformulier. */
class ReviewRequestMail extends Mailable
{
    use Queueable;

    /** [onderwerp, aanhef, tekst, knop, beleid, afsluiter] */
    private const T = [
        'nl' => ['Hoe was uw bestelling {id}?', 'Geachte klant,', 'Uw bestelling <b>{id}</b> bij {shop} is ruim een week geleden bezorgd. Wilt u de producten beoordelen? Dat helpt andere klanten en kost een minuut.', 'Beoordeling schrijven', 'Dit is een eenmalige e-mail over uw bestelling. Wij publiceren beoordelingen van echte kopers ongeacht de score; alleen onwettige of kwetsende inhoud publiceren wij niet.', 'Met vriendelijke groet,'],
        'en' => ['How was your order {id}?', 'Dear customer,', 'Your order <b>{id}</b> from {shop} was delivered over a week ago. Would you rate the products? It helps other customers and takes a minute.', 'Write a review', 'This is a one-off email about your order. We publish reviews from real buyers whatever the score; we only leave out unlawful or abusive content.', 'Kind regards,'],
        'de' => ['Wie war Ihre Bestellung {id}?', 'Sehr geehrte Kundin, sehr geehrter Kunde,', 'Ihre Bestellung <b>{id}</b> bei {shop} wurde vor über einer Woche zugestellt. Möchten Sie die Produkte bewerten? Das hilft anderen Kunden und dauert eine Minute.', 'Bewertung schreiben', 'Dies ist eine einmalige E-Mail zu Ihrer Bestellung. Wir veröffentlichen Bewertungen echter Käufer unabhängig von der Note; nur rechtswidrige oder beleidigende Inhalte veröffentlichen wir nicht.', 'Mit freundlichen Grüßen'],
        'fr' => ['Comment était votre commande {id} ?', 'Chère cliente, cher client,', 'Votre commande <b>{id}</b> chez {shop} a été livrée il y a plus d’une semaine. Voulez-vous évaluer les produits ? Cela aide les autres clients et prend une minute.', 'Écrire un avis', 'Ceci est un e-mail unique concernant votre commande. Nous publions les avis de vrais acheteurs quelle que soit la note ; seuls les contenus illicites ou injurieux ne sont pas publiés.', 'Cordialement,'],
        'es' => ['¿Qué tal su pedido {id}?', 'Estimado/a cliente:', 'Su pedido <b>{id}</b> de {shop} se entregó hace más de una semana. ¿Quiere valorar los productos? Ayuda a otros clientes y lleva un minuto.', 'Escribir una reseña', 'Este es un correo único sobre su pedido. Publicamos las reseñas de compradores reales sea cual sea la puntuación; solo omitimos contenido ilícito u ofensivo.', 'Atentamente,'],
        'it' => ['Com’è andato il tuo ordine {id}?', 'Gentile cliente,', 'Il tuo ordine <b>{id}</b> da {shop} è stato consegnato più di una settimana fa. Vuoi valutare i prodotti? Aiuta gli altri clienti e richiede un minuto.', 'Scrivi una recensione', 'Questa è un’e-mail una tantum sul tuo ordine. Pubblichiamo le recensioni di acquirenti reali indipendentemente dal voto; omettiamo solo contenuti illeciti o offensivi.', 'Cordiali saluti,'],
        'pl' => ['Jak minęło zamówienie {id}?', 'Szanowni Państwo,', 'Zamówienie <b>{id}</b> w {shop} zostało dostarczone ponad tydzień temu. Czy ocenią Państwo produkty? To pomaga innym klientom i zajmuje minutę.', 'Napisz opinię', 'To jednorazowa wiadomość o Państwa zamówieniu. Publikujemy opinie prawdziwych kupujących niezależnie od oceny; pomijamy tylko treści niezgodne z prawem lub obraźliwe.', 'Z wyrazami szacunku,'],
        'ar' => ['كيف كان طلبك {id}؟', 'عزيزنا العميل،', 'تم تسليم طلبك <b>{id}</b> من {shop} قبل أكثر من أسبوع. هل تقيّم المنتجات؟ هذا يساعد العملاء الآخرين ويستغرق دقيقة.', 'اكتب تقييماً', 'هذه رسالة واحدة عن طلبك. ننشر تقييمات المشترين الحقيقيين أياً كانت الدرجة؛ ولا نستبعد إلا المحتوى المخالف للقانون أو المسيء.', 'مع أطيب التحيات،'],
    ];

    public function __construct(public Order $order, public string $url) {}

    public static function enabled(): bool
    {
        return ! in_array(config('mail.default'), ['log', 'array', null, ''], true);
    }

    public static function sendFor(Order $order, string $url): bool
    {
        if (! $order->email || ! static::enabled()) {
            return false;
        }
        try {
            Mail::to($order->email)->send(new static($order, $url));

            return true;
        } catch (Throwable $e) {
            Log::warning('Beoordelingsuitnodiging mislukt', ['order' => $order->order_no, 'error' => $e->getMessage()]);

            return false;
        }
    }

    private function t(): array
    {
        return self::T[array_key_exists($this->order->lang, self::T) ? $this->order->lang : 'en'];
    }

    private function fill(string $s): string
    {
        return str_replace(['{id}', '{shop}'], [e($this->order->order_no), e(Setting::brand()['name'])], $s);
    }

    public function envelope(): Envelope
    {
        return new Envelope(subject: strip_tags($this->fill($this->t()[0])), replyTo: [Setting::brand()['email']]);
    }

    public function content(): Content
    {
        [$_, $hello, $body, $button, $policy, $bye] = $this->t();
        $brand = Setting::brand();
        $dir = $this->order->lang === 'ar' ? 'rtl' : 'ltr';
        $html = '<div dir="'.$dir.'" style="font-family:Arial,sans-serif;font-size:15px;color:#14161b;max-width:560px">'
            .'<p>'.e($hello).'</p><p>'.$this->fill($body).'</p>'
            .'<p><a href="'.e($this->url).'" style="display:inline-block;background:#14161b;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none">'.e($button).'</a></p>'
            .'<p style="font-size:13px;color:#6b7080">'.e($policy).'</p>'
            .'<p>'.e($bye).'<br>'.e($brand['name']).' · '.e($brand['email']).'</p></div>';

        return new Content(htmlString: $html);
    }
}
