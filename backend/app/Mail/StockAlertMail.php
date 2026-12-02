<?php

namespace App\Mail;

use App\Models\Setting;
use App\Models\StockAlert;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

/** Eénmalige melding dat een uitverkocht product weer leverbaar is. Geen reclame en geen vervolgmails. */
class StockAlertMail extends Mailable
{
    use Queueable;

    /** [onderwerp, aanhef, tekst, knop, afsluiting, afsluiter] */
    private const T = [
        'nl' => ['{name} is weer op voorraad', 'Geachte klant,', 'U vroeg ons te mailen zodra <b>{name}</b> weer leverbaar is. Dat is nu het geval. Let op: de voorraad kan beperkt zijn.', 'Product bekijken', 'Dit is een eenmalige e-mail op uw verzoek; wij sturen hierna niets meer en hebben uw e-mailadres voor dit doel verwijderd.', 'Met vriendelijke groet,'],
        'en' => ['{name} is back in stock', 'Dear customer,', 'You asked us to email you when <b>{name}</b> is available again. It is now. Stock may be limited.', 'View product', 'This is a one-off email at your request; we will not email you again about it and have deleted your address for this purpose.', 'Kind regards,'],
        'de' => ['{name} ist wieder auf Lager', 'Sehr geehrte Kundin, sehr geehrter Kunde,', 'Sie baten uns um eine E-Mail, sobald <b>{name}</b> wieder lieferbar ist. Das ist jetzt der Fall. Der Bestand kann begrenzt sein.', 'Produkt ansehen', 'Dies ist eine einmalige E-Mail auf Ihren Wunsch; wir schreiben Ihnen dazu nicht erneut und haben Ihre Adresse für diesen Zweck gelöscht.', 'Mit freundlichen Grüßen'],
        'fr' => ['{name} est de nouveau en stock', 'Chère cliente, cher client,', 'Vous nous avez demandé de vous écrire quand <b>{name}</b> serait de nouveau disponible. C’est le cas. Le stock peut être limité.', 'Voir le produit', 'Ceci est un e-mail unique à votre demande ; nous ne vous écrirons plus à ce sujet et avons supprimé votre adresse pour cet usage.', 'Cordialement,'],
        'es' => ['{name} vuelve a estar disponible', 'Estimado/a cliente:', 'Nos pidió que le avisáramos cuando <b>{name}</b> volviera a estar disponible. Ya lo está. Las existencias pueden ser limitadas.', 'Ver producto', 'Este es un correo único a petición suya; no volveremos a escribirle sobre esto y hemos eliminado su dirección para este fin.', 'Atentamente,'],
        'it' => ['{name} è di nuovo disponibile', 'Gentile cliente,', 'Ci hai chiesto di avvisarti quando <b>{name}</b> fosse di nuovo disponibile. Ora lo è. Le scorte potrebbero essere limitate.', 'Vedi il prodotto', 'Questa è un’e-mail una tantum su tua richiesta; non ti scriveremo più al riguardo e abbiamo eliminato il tuo indirizzo per questo scopo.', 'Cordiali saluti,'],
        'pl' => ['{name} jest ponownie dostępny', 'Szanowni Państwo,', 'Prosili Państwo o wiadomość, gdy <b>{name}</b> będzie znów dostępny. Jest już dostępny. Zapas może być ograniczony.', 'Zobacz produkt', 'To jednorazowa wiadomość na Państwa prośbę; nie będziemy już pisać w tej sprawie i usunęliśmy Państwa adres w tym celu.', 'Z wyrazami szacunku,'],
        'ar' => ['{name} متوفر من جديد', 'عزيزنا العميل،', 'طلبت منا مراسلتك عندما يتوفر <b>{name}</b> مجدداً. وقد توفر الآن. قد تكون الكمية محدودة.', 'عرض المنتج', 'هذه رسالة واحدة بناءً على طلبك؛ لن نراسلك بخصوصه مرة أخرى وقد حذفنا عنوانك لهذا الغرض.', 'مع أطيب التحيات،'],
    ];

    public function __construct(public StockAlert $alert, public string $productName, public string $url) {}

    public static function enabled(): bool
    {
        return ! in_array(config('mail.default'), ['log', 'array', null, ''], true);
    }

    public static function sendFor(StockAlert $alert, string $productName, string $url): bool
    {
        if (! static::enabled()) {
            return false;
        }
        try {
            Mail::to($alert->email)->send(new static($alert, $productName, $url));

            return true;
        } catch (Throwable $e) {
            Log::warning('Voorraadmelding mislukt', ['alert' => $alert->id, 'error' => $e->getMessage()]);

            return false;
        }
    }

    private function t(): array
    {
        return self::T[array_key_exists($this->alert->lang, self::T) ? $this->alert->lang : 'en'];
    }

    private function fill(string $s): string
    {
        return str_replace('{name}', e($this->productName), $s);
    }

    public function envelope(): Envelope
    {
        return new Envelope(subject: strip_tags($this->fill($this->t()[0])), replyTo: [Setting::brand()['email']]);
    }

    public function content(): Content
    {
        [$_, $hello, $body, $button, $note, $bye] = $this->t();
        $brand = Setting::brand();
        $dir = $this->alert->lang === 'ar' ? 'rtl' : 'ltr';
        $html = '<div dir="'.$dir.'" style="font-family:Arial,sans-serif;font-size:15px;color:#14161b;max-width:560px">'
            .'<p>'.e($hello).'</p><p>'.$this->fill($body).'</p>'
            .'<p><a href="'.e($this->url).'" style="display:inline-block;background:#14161b;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none">'.e($button).'</a></p>'
            .'<p style="font-size:13px;color:#6b7080">'.e($note).'</p>'
            .'<p>'.e($bye).'<br>'.e($brand['name']).' · '.e($brand['email']).'</p></div>';

        return new Content(htmlString: $html);
    }
}
