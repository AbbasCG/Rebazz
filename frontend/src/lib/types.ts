export type LangCode = 'nl' | 'en' | 'de' | 'fr' | 'es' | 'it' | 'pl' | 'ar' | string;

export interface Brand {
  name: string;
  domain: string;
  email: string;
  company: string;
  kvk: string;
  btw: string;
  address: string;
  returnAddress: string;
}

export interface Zone {
  id: string;
  name: string;
  countries: string[];
  rate: number;
  freeFrom: number;
  days: [number, number];
  vat: boolean;
  express: number;
}

export interface Review {
  text: string;
  name: string;
  city?: string;
  country?: string;
  rating?: number;
}

/** Keuze zoals maat of kleur: de namen en waarden worden door de eigenaar ingevoerd. */
export interface ProductOption { name: string; values: string[] }

/** Eén combinatie van opties (bijv. Zwart / M) met eigen prijs, voorraad en foto. */
export interface ProductVariant {
  id: number;
  label: string;
  values: Record<string, string>;
  sku: string;
  price: number;          // geldende prijs (eigen prijs of die van het product)
  image: string;
  inStock: boolean;
  stockLeft: number | null;
  /* Alleen in het beheer: */
  ownPrice?: number | null;
  cost?: number | null;
  cjVid?: string;
  stock?: number;
}

export interface Product {
  id: string;
  slug?: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  /** Laagste prijs van de 30 dagen vóór de laatste prijsverlaging (alleen als er een verlaging was). */
  priceRef?: number | null;
  compare: number | null;
  cost?: number;
  image: string;
  images?: string[];
  options?: ProductOption[];
  variants?: ProductVariant[];
  icon: string;
  hue: number;
  supplier?: string;
  supplierUrl?: string;
  cjVid?: string;
  cjFrom?: string;
  cjLogistic?: string;
  warehouse: string;
  days: [number, number];
  stock?: number;
  /** Voorraad: alleen als het product voorraad bijhoudt. inStock=false => uitverkocht; stockLeft = nog maar een paar stuks. */
  trackStock?: boolean;
  inStock?: boolean;
  stockLeft?: number | null;
  rating: number;
  reviews: number;
  sold?: number;
  status: 'active' | 'draft';
  description: string;
  features: string[];
  /** GPSR: fabrikant, in de EU gevestigde verantwoordelijke en veiligheidsinformatie. */
  manufacturer?: string;
  euResponsible?: string;
  safetyInfo?: string;
}

export interface Catalog {
  /** false = betalen is nog niet ingesteld (Stripe): bestellen kan dan nog niet. Ontbreekt in de ingebouwde reservecatalogus. */
  payments?: boolean;
  brand: Brand;
  currency: string;
  zones: Zone[];
  reviews: Review[];
  products: Product[];
}

/** AI-hulp in het beheer (Claude). */
export interface AiStatus { enabled: boolean; model: string; today: { calls: number; input: number; output: number; limit: number; mine: number; myLimit: number }; month: { calls: number; input: number; output: number } }
export interface AiDescription { description: string; features: string[]; meta_description: string }
export interface AiAdCopy { variants: { headline: string; text: string; cta: string }[]; hashtags: string[] }
export interface AiVideoScript { scenes: { time: string; role: string; visual: string; voiceover: string; caption: string }[]; hashtags: string[] }
export interface AiSupportReply { language: string; translation_nl: string; summary_nl: string; category: string; reply: string; actions: string[] }

/** Resultaat van een CSV-import (voorbeeld of toegepast). */
export interface ImportResult {
  dryRun?: boolean; applied?: boolean; checksum: string; error?: string; message?: string;
  summary: { create: number; update: number; unchanged: number; variantsCreate: number; variantsUpdate: number; variantsDelete: number; warnings: number };
  errors: { line: number; id: string; messages: string[] }[]; errorCount: number;
  items: { line: number; action: 'create' | 'update' | 'unchanged'; id: string; name: string; changes: string[]; variants: { create: number; update: number; delete: number } | null; warnings: string[] }[];
}
export interface FeedCheck { url: string; items: number; https: boolean; excluded: { id: string; name: string; reason: string }[] }

/** Ingelogde medewerker van het beheer. */
export interface StaffMe {
  name: string; email: string; role: 'owner' | 'manager' | 'support' | 'marketing'; areas: string[]; breakGlass: boolean; require2fa: boolean;
  twoFactor: { enabled: boolean; recoveryLeft: number; since: string | null };
}
export interface TeamMember { id: number; name: string; email: string; role: StaffMe['role']; active: boolean; twoFactor: boolean; lastLogin: string | null; breakGlass: boolean }
export interface AuditEntry { id: number; user_label: string | null; action: string; detail: string | null; ip: string | null; created_at: string }

/** Statistieken-rapport (alleen bezoekers die toestemming gaven). */
export interface AnalyticsReport {
  days: number; from: string; retentionMonths: number;
  totals: { visitors: number; sessions: number; pageviews: number };
  series: { date: string; visitors: number; pageviews: number }[];
  funnel: { visitors: number; product: number; cart: number; checkout: number; purchase: number };
  tracked: { purchases: number; revenue: number };
  orders: { count: number; revenue: number };
  products: { id: string; name: string; views: number; carts: number }[];
  pages: { path: string; views: number; visitors: number }[];
  sources: { source: string; sessions: number; purchases: number; revenue: number }[];
  campaigns: { campaign: string; source: string | null; medium: string | null; sessions: number; purchases: number; revenue: number }[];
  devices: { device: string; sessions: number }[];
}

/** Nieuwsbrief-campagne in het beheer. */
export interface Campaign {
  id: number; subject: string; body: string; cta_label: string | null; cta_url: string | null; lang: string | null;
  status: 'draft' | 'sending' | 'sent'; sent: number; failed: number; audience: number;
  started_at: string | null; finished_at: string | null; created_at: string;
}
export interface CampaignInput { subject: string; body: string; cta_label?: string | null; cta_url?: string | null; lang?: string | null }

/** Bestelling in het klantaccount. */
export interface AccountOrder {
  order_no: string; date: string; status: string; step: number; delayed: boolean; carrier: string; tracking: string; total: number;
  items: { name: string; variant: string | null; qty: number; price: number }[];
  invoiceUrl: string | null; anonymized: boolean; returnable: boolean; returnCount: number;
}
export interface AccountOrderDetail extends AccountOrder {
  shipping: number; discount: number; country: string; returnDeadline: string;
  returnItems: { id: number; name: string; qty: number; returnable: number }[];
  returns: CustomerReturn[];
}

/** Retour zoals de klant die ziet. */
export interface CustomerReturn {
  rma: string;
  status: 'requested' | 'approved' | 'rejected' | 'received' | 'refunded';
  reason: string;
  date: string;
  items: { name: string; qty: number }[];
  note: string | null;
  returnAddress: string | null;
  refundAmount: number | null;
  creditNoteUrl: string | null;
}

/** Antwoord van "bestelling volgen", inclusief retourgegevens. */
export interface TrackedOrder {
  order_no: string; date: string; step: number; carrier: string; tracking: string; delayed: boolean; refunded: boolean;
  returnable: boolean;
  returnDeadline: string;
  items: { id: number; name: string; qty: number; returnable: number }[];
  returns: CustomerReturn[];
}

/** Retour in het beheer. */
export interface AdminReturn {
  id: string;
  status: CustomerReturn['status'];
  reason: string;
  comment: string | null;
  adminNote: string | null;
  returnTracking: string;
  refundAmount: number | null;
  creditNote: string | null;
  date: string;
  approvedAt: string | null;
  receivedAt: string | null;
  refundedAt: string | null;
  order: { id: string; customer: string; email: string; country: string; total: number; status: string };
  items: { name: string; qty: number; price: number; tracked: boolean; restocked: number }[];
  suggestedRefund: number;
}

export interface CartLine {
  id: string;
  qty: number;
  v?: number; // variant-id (alleen bij producten met varianten)
}

export interface OrderItem {
  id: string;
  sku: string;
  name: string;
  price: number;
  cost: number;
  qty: number;
  supplier: string;
  supplierUrl: string;
}

export interface Order {
  id: string;
  pi: string;
  live: boolean;
  date: string;
  customer: string;
  email: string;
  phone: string;
  country: string;
  address: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  cost: number;
  payment: string;
  shipMethod: string;
  lang: string;
  step: number;
  carrier: string;
  tracking: string;
  delayed: boolean;
  refunded: boolean;
  paid: boolean;
  cjStatus: string;
  cjOrders: string;
  cjError: string;
}

/** Geverifieerde beoordelingen (winkel en beheer). */
export interface PublicReview { id: number; name: string; rating: number; title: string | null; body: string; date: string; verified: boolean }
export interface ProductReviewList {
  summary: { average: number; count: number; histogram: Record<1 | 2 | 3 | 4 | 5, number> };
  reviews: PublicReview[];
  hasMore: boolean;
  moderated: boolean;
}
export interface ReviewItem { id: string; name: string; image: string | null }
export interface AdminReview {
  id: number; productId: string; product: string; orderNo: string | null; name: string; rating: number; title: string | null; body: string;
  status: 'published' | 'pending' | 'hidden'; hiddenReason: string | null; date: string | null;
}
