import type { DocSet } from './types';

const UPDATED = '2026-12-02';

export const nl: DocSet = {
  voorwaarden: {
    slug: 'voorwaarden', group: 'legal', title: 'Algemene voorwaarden', updated: UPDATED,
    lead: 'De afspraken die gelden wanneer u bij {company} bestelt.',
    blocks: [
      { h: '1. Wie wij zijn', p: ['{company}, gevestigd aan {address}, ingeschreven bij de Kamer van Koophandel onder nummer {kvk}, btw-nummer {btw}. U bereikt ons via {email}.'] },
      { h: '2. Toepasselijkheid', p: ['Deze voorwaarden gelden voor elk aanbod van {company} en voor elke overeenkomst op afstand tussen {company} en de consument. Voordat de overeenkomst wordt gesloten, stellen wij deze tekst ter beschikking. Op verzoek sturen wij de voorwaarden kosteloos toe.'] },
      { h: '3. Het aanbod', p: ['Elk product wordt zo volledig en nauwkeurig mogelijk beschreven; afbeeldingen geven het product waarheidsgetrouw weer. Bij elk product ziet u de totale prijs inclusief btw, de verzendkosten voor uw land en de verwachte levertijd. Kennelijke vergissingen of fouten in het aanbod binden {company} niet.'] },
      { h: '4. De overeenkomst', p: ['De overeenkomst komt tot stand op het moment dat u de betaling voltooit op de beveiligde betaalpagina van onze betaaldienstverlener. Wij bevestigen uw bestelling direct per e-mail. Wij mogen een bestelling weigeren of onder voorwaarden uitvoeren, bijvoorbeeld bij een vermoeden van misbruik of bij een product dat niet meer leverbaar is; in dat geval ontvangt u uw betaling terug.'] },
      { h: '5. Prijzen en betaling', ul: [
        'Alle prijzen zijn in euro en inclusief btw van het land van bestemming binnen de Europese Unie (OSS-regeling).',
        'Bij levering buiten de EU kunnen invoerrechten en lokale belastingen gelden. Wij vermelden dit vóór het afronden van de bestelling.',
        'U betaalt via de betaalmethoden die bij het afrekenen worden getoond. De betaling verloopt via een gecertificeerde betaaldienstverlener; wij zien en bewaren uw kaart- of bankgegevens niet.'] },
      { h: '6. Levering', p: ['Wij leveren op het adres dat u bij de bestelling opgeeft. De verwachte levertijd staat bij het product en op onze pagina Verzending. Zonder andere afspraak leveren wij uiterlijk binnen 30 dagen na uw bestelling. Wordt die termijn overschreden, dan kunt u de overeenkomst kosteloos ontbinden.', 'Het risico van beschadiging of vermissing ligt bij {company} tot het moment van bezorging. Producten kunnen rechtstreeks door onze logistieke partners worden verzonden, ook vanuit magazijnen buiten de EU.'] },
      { h: '7. Herroepingsrecht en retourneren', p: ['U mag een bestelling binnen 14 dagen na ontvangst zonder opgave van reden herroepen. {company} verlengt deze termijn vrijwillig tot 30 dagen. De volledige regeling staat op de pagina Herroepen en op de pagina Retourneren.'] },
      { h: '8. Conformiteit en wettelijke garantie', p: ['{company} staat ervoor in dat de producten aan de overeenkomst voldoen, aan de in het aanbod genoemde specificaties en aan de eisen van deugdelijkheid en bruikbaarheid die u redelijkerwijs mag stellen. De wettelijke garantie (minimaal twee jaar) blijft onverminderd gelden. Meld een gebrek binnen redelijke tijd na ontdekking via {email}.'] },
      { h: '9. Productveiligheid', p: ['Per product vermelden wij, voor zover van toepassing, de fabrikant of importeur en de veiligheidsinformatie. Vragen of meldingen over productveiligheid kunt u sturen naar {email}.'] },
      { h: '10. Intellectueel eigendom', p: ['Alle teksten, afbeeldingen, logo\'s en software op deze website behoren toe aan {company} of haar licentiegevers. Zonder voorafgaande schriftelijke toestemming mag u ze niet kopiëren of hergebruiken.'] },
      { h: '11. Overmacht', p: ['Als wij door overmacht tijdelijk niet kunnen leveren, informeren wij u en schorten wij de levering op. Duurt de overmacht langer dan 30 dagen, dan kunnen beide partijen de overeenkomst ontbinden; reeds betaalde bedragen betalen wij terug.'] },
      { h: '12. Klachten', p: ['Klachten over een bestelling of over onze dienstverlening kunt u indienen via {email}. Wij bevestigen uw klacht en reageren binnen 14 dagen inhoudelijk. Komen wij er samen niet uit, dan kunt u zich wenden tot een erkende geschillencommissie of voor informatie en advies terecht bij ConsuWijzer (consuwijzer.nl).'] },
      { h: '13. Toepasselijk recht', p: ['Op deze overeenkomsten is Nederlands recht van toepassing, onverminderd de dwingende consumentenbescherming van het land waar u woont.'] }
    ]
  },

  privacy: {
    slug: 'privacy', group: 'legal', title: 'Privacyverklaring', updated: UPDATED,
    lead: 'Hoe {company} omgaat met uw persoonsgegevens, en welke rechten u heeft.',
    blocks: [
      { h: 'Wie is verantwoordelijk?', p: ['{company}, {address} (KvK {kvk}), is verantwoordelijk voor de verwerking van uw persoonsgegevens zoals beschreven in deze verklaring, in overeenstemming met de Algemene verordening gegevensbescherming (AVG). Voor vragen kunt u mailen naar {email}.'] },
      { h: 'Welke gegevens verwerken wij en waarom?', ul: [
        'Naam, adres, e-mailadres en eventueel telefoonnummer: om uw bestelling uit te voeren en te bezorgen (grondslag: uitvoering van de overeenkomst).',
        'Bestel- en betaalgegevens: voor de financiële afhandeling, facturering en onze wettelijke administratieplicht van 7 jaar (grondslag: wettelijke verplichting).',
        'Contact met de klantenservice, retouren en herroepingen: om uw vraag of verzoek af te handelen (grondslag: overeenkomst en gerechtvaardigd belang).',
        'Nieuwsbriefabonnement: uw e-mailadres en taal, na bevestiging via een bevestigingsmail (dubbele opt-in; grondslag: toestemming). Elke mail bevat een afmeldlink.',
        'Herinnering bij een verlaten winkelwagen: alleen als u daarvoor in de kassa toestemming geeft.',
        'Bezoekstatistieken: alleen met uw toestemming voor analytische cookies, zonder derden en zonder IP-adres (grondslag: toestemming).',
        'Beveiliging en fraudepreventie: technische logbestanden en risicocontroles van bestellingen (grondslag: gerechtvaardigd belang).'] },
      { h: 'Met wie delen wij gegevens?', p: ['Alleen met partijen die nodig zijn om uw bestelling uit te voeren of onze website te laten werken:'], ul: [
        'betaaldienstverleners (Stripe) voor het afhandelen van betalingen;',
        'leveranciers en vervoerders voor het verzenden van uw bestelling en het bijhouden van de zending;',
        'onze hosting- en e-mailproviders voor het draaien van de website en het versturen van berichten;',
        'adviseurs, zoals onze boekhouder, en autoriteiten wanneer de wet dat vereist.'] },
      { p: ['Met deze partijen maken wij waar nodig verwerkersafspraken. Worden gegevens verwerkt buiten de Europese Economische Ruimte (bijvoorbeeld door een leverancier of vervoerder in het land van bestemming), dan zorgen wij voor passende waarborgen, zoals de standaardcontractbepalingen van de Europese Commissie. Wij verkopen uw gegevens niet.'] },
      { h: 'Hoe lang bewaren wij gegevens?', ul: [
        'Bestel- en factuurgegevens: 7 jaar (fiscale bewaarplicht).',
        'Accountgegevens: zolang uw account bestaat; daarna verwijderen wij ze, behalve wat wij wettelijk moeten bewaren.',
        'Nieuwsbrief: tot u zich afmeldt.',
        'Contact met de klantenservice en technische logbestanden: niet langer dan nodig voor de afhandeling en de beveiliging.'] },
      { h: 'Uw rechten', p: ['U heeft het recht op inzage, correctie, verwijdering, beperking van de verwerking en overdraagbaarheid van uw gegevens, en het recht om bezwaar te maken. Heeft u toestemming gegeven, dan mag u die op elk moment intrekken. Op de pagina Mijn gegevens kunt u een verzoek indienen; wij reageren binnen een maand. Komen wij er niet uit, dan kunt u een klacht indienen bij de Autoriteit Persoonsgegevens (autoriteitpersoonsgegevens.nl).'] },
      { h: 'Beveiliging', p: ['Wij beveiligen onze website met versleutelde verbindingen (HTTPS), beperken de toegang tot persoonsgegevens tot wie dat nodig heeft en bewaren dagelijks een back-up. Betaalgegevens komen niet op onze servers.'] },
      { h: 'Kinderen', p: ['Onze website en nieuwsbrief zijn niet bedoeld voor kinderen onder de 16 jaar en wij verzamelen niet bewust persoonsgegevens van hen. Bestellingen en toestemmingen (zoals voor de nieuwsbrief) vragen wij alleen aan personen van 16 jaar en ouder; voor jongere kinderen is toestemming van hun ouders of voogd nodig. Denkt u dat wij gegevens van een kind hebben? Mail {email}; wij verwijderen die dan zo snel mogelijk.'] },
      { h: 'Cookies en lokale opslag', p: ['Welke cookies en gegevens wij op uw apparaat plaatsen, leest u in onze cookieverklaring.'] },
      { h: 'Wijzigingen', p: ['Wij kunnen deze verklaring aanpassen. De datum van de laatste wijziging staat bovenaan deze pagina.'] }
    ]
  },

  cookies: {
    slug: 'cookies', group: 'legal', title: 'Cookieverklaring', updated: UPDATED,
    lead: 'Welke gegevens wij op uw apparaat bewaren, waarvoor, en hoe u uw keuze wijzigt.',
    blocks: [
      { h: 'Kort samengevat', p: ['Zonder uw toestemming gebruiken wij alleen functionele opslag die de winkel nodig heeft om te werken. Analytische en marketingopslag zijn standaard uitgeschakeld en worden pas actief als u daarvoor kiest. Wij meten niets als uw browser Do Not Track of Global Privacy Control aanstaat.'] },
      { h: 'Wat bewaren wij?', special: 'storage' },
      { h: 'Analytische gegevens', p: ['Met uw toestemming meten wij het gebruik van de winkel (bezochte pagina\'s, producten en bestelstappen) met ons eigen systeem. Wij gebruiken daarvoor geen diensten van derden, geen cookies, geen IP-adres en geen vingerafdruk; alleen een willekeurig bezoekernummer in uw browser. Trekt u uw toestemming in, dan wissen wij dat nummer en de bijbehorende gegevens.'] },
      { h: 'Marketing', p: ['Alleen als u toestemming geeft voor marketing en {company} advertentiemeting heeft ingeschakeld, laden wij advertentiepixels van platforms zoals Meta, TikTok of Google. Die partijen kunnen dan eigen cookies plaatsen; zie hun privacyverklaringen. Zonder uw toestemming wordt er niets van deze partijen geladen.'] },
      { h: 'Uw keuze wijzigen of intrekken', p: ['U kunt uw toestemming op elk moment aanpassen; intrekken is net zo eenvoudig als geven.'], special: 'cookie-settings' },
      { h: 'Verwijderen via uw browser', p: ['U kunt opgeslagen gegevens ook verwijderen via de instellingen van uw browser. Let op: dan verdwijnen ook uw winkelwagen en voorkeuren.'] }
    ]
  },

  verzending: {
    slug: 'verzending', group: 'service', title: 'Verzending en levertijden', updated: UPDATED,
    lead: 'Waar wij naartoe leveren, wat het kost en hoe lang het duurt.',
    blocks: [
      { h: 'Verzendkosten en levertijd per regio', p: ['Wij verzenden naar meer dan 30 landen. De levertijd hangt af van uw land en het magazijn waarvandaan het product vertrekt. Bij elk product ziet u een verwachte leverdatum voor uw land.'], special: 'zones' },
      { h: 'Track en trace', p: ['Zodra uw bestelling is verzonden, ontvangt u per e-mail een trackingcode. Via Bestelling volgen op de website ziet u de status van uw zending. Bevat uw bestelling meerdere producten, dan kan het zijn dat u ze in meerdere pakketten ontvangt.'] },
      { h: 'Bestellingen buiten de EU', p: ['Voor leveringen buiten de Europese Unie kunnen invoerrechten, btw en andere lokale heffingen gelden. Die zijn niet altijd in de prijs inbegrepen; wij vermelden dit vóór het afronden van uw bestelling. Verzend- en douanevoorwaarden van het land van bestemming zijn van toepassing.'] },
      { h: 'Vertraging of vermissing', p: ['Duurt uw levering langer dan verwacht? Neem contact op via {email} met uw bestelnummer. Is uw pakket zoek of beschadigd aangekomen, dan zorgen wij voor een oplossing: een nieuwe levering of een terugbetaling. Duurt een levering langer dan 30 dagen, dan kunt u de overeenkomst kosteloos ontbinden.'] }
    ]
  },

  retourneren: {
    slug: 'retourneren', group: 'service', title: 'Retourneren en terugbetalen', updated: UPDATED,
    lead: 'U heeft 30 dagen bedenktijd. Zo regelt u een retour.',
    blocks: [
      { h: 'Zo werkt het', ul: [
        'Meld uw retour binnen 30 dagen na ontvangst aan via {email}, met uw bestelnummer en de reden (die laatste is niet verplicht).',
        'Binnen 24 uur op werkdagen ontvangt u het retouradres en, waar mogelijk, een retourlabel.',
        'Verpak het product zorgvuldig, bij voorkeur in de originele verpakking, en stuur het binnen 14 dagen na uw melding terug.',
        'Na ontvangst en controle betalen wij het aankoopbedrag binnen 14 dagen terug via de oorspronkelijke betaalmethode.'] },
      { h: 'Retouradres', p: ['{returnAddress}'] },
      { h: 'Kosten', p: ['Waar mogelijk sturen wij u een retourlabel. Sturen wij dat niet mee, dan zijn de kosten voor het terugsturen voor uw rekening, tenzij het product defect of niet conform was. Wij betalen de standaardverzendkosten van uw bestelling terug.'] },
      { h: 'Beschadigd of defect product', p: ['Stuur ons een foto naar {email}. In de meeste gevallen ontvangt u kosteloos een vervangend product of een volledige terugbetaling, zonder dat u het product hoeft terug te sturen.'] },
      { h: 'Uitzonderingen', p: ['Voor producten die op uw specificaties zijn gemaakt, verzegelde producten die om hygiënische of gezondheidsredenen niet kunnen worden teruggenomen nadat de verzegeling is verbroken, en producten die snel kunnen bederven, geldt het wettelijke herroepingsrecht niet of beperkt. Dit staat dan vooraf bij het product vermeld.'] }
    ]
  },

  herroeping: {
    slug: 'herroeping', group: 'service', title: 'Herroepen', updated: UPDATED,
    lead: 'Uw bestelling ontbinden kan 30 dagen lang, zonder opgave van reden.',
    blocks: [
      { h: 'Uw herroepingsrecht', p: ['U heeft het recht uw bestelling binnen 14 dagen na ontvangst zonder opgave van reden te herroepen. {company} verlengt die termijn vrijwillig tot 30 dagen. U kunt herroepen via het formulier hieronder, per e-mail aan {email} of met het modelformulier.', 'Wij betalen alle ontvangen betalingen, inclusief de standaardverzendkosten, binnen 14 dagen terug nadat wij uw herroeping hebben ontvangen. Wij mogen wachten met terugbetalen tot wij het product hebben terugontvangen of u heeft aangetoond dat u het heeft teruggestuurd.'] },
      { h: 'Online herroepen', special: 'withdrawal-form' },
      { h: 'Modelformulier voor herroeping', p: ['Aan: {company}, {address}, {email}', 'Ik deel u hierbij mede dat ik onze overeenkomst betreffende de verkoop van de volgende producten herroep: ………', 'Besteld op / ontvangen op: ………  Bestelnummer: ………', 'Naam en adres consument: ………', 'Datum en handtekening (alleen bij een papieren formulier): ………'] }
    ]
  },

  'over-ons': {
    slug: 'over-ons', group: 'company', title: 'Over {company}',
    lead: 'Een Nederlandse webwinkel met zorgvuldig geselecteerde producten en een duidelijke belofte aan de klant.',
    blocks: [
      { h: 'Wat wij doen', p: ['{company} is een Nederlandse webwinkel. Wij selecteren producten op kwaliteit, levertijd en klanttevredenheid, en leveren die aan klanten in meer dan 30 landen. Waar mogelijk verzenden wij vanuit magazijnen in Europa, zodat uw bestelling sneller bij u is.'] },
      { h: 'Waar wij voor staan', ul: [
        'Duidelijke prijzen: de prijs inclusief btw en verzendkosten ziet u vóór u betaalt.',
        '30 dagen bedenktijd: u mag uw bestelling 30 dagen na ontvangst zonder reden retourneren.',
        'Veilig betalen: via een gecertificeerde betaaldienstverlener; uw betaalgegevens komen niet op onze servers.',
        'Gewoon bereikbaar: wij reageren op werkdagen binnen 24 uur op uw bericht.'] },
      { h: 'Licenties', p: ['De lettertypen Inter en Fraunces gebruiken wij onder de SIL Open Font License 1.1. De winkel is gebouwd met Laravel en React (MIT-licentie). Foto\'s en teksten van producten gebruiken wij alleen met toestemming van de rechthebbende.'] },
      { h: 'Contact', p: ['Een vraag of opmerking? Kijk op onze contactpagina of mail naar {email}.'] }
    ]
  },

  contact: {
    slug: 'contact', group: 'company', title: 'Contact en bedrijfsgegevens',
    lead: 'Hoe u ons bereikt, en wie er achter de winkel zit.',
    blocks: [
      { special: 'contact-cards' },
      { h: 'Bereikbaarheid', p: ['Maandag tot en met vrijdag van 09:00 tot 17:00 uur (CET). Wij reageren binnen 24 uur op werkdagen.'] },
      { h: 'Handige links', ul: ['Bestelling volgen: via Bestelling volgen bovenaan de website.', 'Retour of herroeping: zie Retourneren en Herroepen.', 'Uw gegevens inzien of laten verwijderen: zie Mijn gegevens.'] }
    ]
  },

  faq: {
    slug: 'faq', group: 'company', title: 'Veelgestelde vragen',
    lead: 'Antwoorden op de meest gestelde vragen over bestellen, verzenden en retourneren.',
    blocks: [{ special: 'faq' }]
  }
};
