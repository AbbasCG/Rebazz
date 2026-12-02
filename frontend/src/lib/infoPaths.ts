/** Adressen van de informatie- en juridische pagina's (pages/InfoPage.tsx). */
export const INFO_SLUGS = ['verzending', 'retourneren', 'herroeping', 'faq', 'voorwaarden', 'privacy', 'cookies', 'over-ons', 'contact'] as const;
export const INFO_PATHS: string[] = INFO_SLUGS.map(s => '/' + s);
