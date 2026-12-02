/** Inhoud van de informatiepagina's. Tekst mag {company}, {email}, {address}, {kvk}, {btw}, {returnAddress} en {domain} bevatten; die worden uit de winkelgegevens ingevuld. */
export type Special = 'zones' | 'storage' | 'cookie-settings' | 'withdrawal-form' | 'contact-cards' | 'faq';

export interface Block {
  h?: string;
  p?: string[];
  ul?: string[];
  special?: Special;
}

export interface Doc {
  slug: string;
  group: 'legal' | 'service' | 'company';
  title: string;
  /** Korte introductie onder de titel; ook de meta-omschrijving. */
  lead: string;
  /** Alleen bij juridische teksten: datum van de laatste wijziging (ISO). */
  updated?: string;
  blocks: Block[];
}

export type DocSet = Record<string, Doc>;
