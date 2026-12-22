// Shapes shared by server and client code.

export type ArtKind = 'abaya' | 'niqab' | 'khimar' | 'hijab' | 'ihram' | 'bag' | 'tool' | 'kit' | 'coffee';

export interface Seller {
  id: string;
  /** Set by the catalog: the seller is the store's own brand, so no "by …" line is shown. */
  house?: boolean;
  niche: string;
  name: string;
  area: string;
  rating: number;
  status: 'applied' | 'active' | 'warning' | 'suspended' | 'declined';
  telegramChatId?: number;
  instagram?: string;
  instapay?: string;
  capacity?: string;
  bostaLocationId?: string;
  /** Person who runs the store. */
  ownerName?: string;
  /** Phone for the team and the courier (shared from Telegram or typed). */
  contactPhone?: string;
  /** Store logo (Supabase Storage). */
  logo?: string;
  governorate?: string;
  /** Full pickup address, for the seller's Bosta pickup location. */
  pickupAddress?: string;
  /** Product photos sent with the application, for the admin's review. */
  samplePhotos?: string[];
  /** Store name for the English site. */
  nameEn?: string;
  /** The seller's story, shown on the store ("meet the roaster"). */
  about?: { ar: string; en?: string };
}

/**
 * A customer's words about a product. Real reviews only: typed in the admin from what a customer
 * who received the order said (orderId), never made up.
 */
export interface Review {
  name: string;
  tags: string[];
  text: string;
  /** 1–5. Reviews without stars (older demo data) don't count in the rating. */
  stars?: number;
  orderId?: number;
  at?: string;
}

/** Average stars and how many reviews have them (null when none do). */
export function ratingOf(reviews: Review[]): { value: number; count: number } | null {
  const rated = reviews.filter((r) => r.stars && r.stars >= 1 && r.stars <= 5);
  if (!rated.length) return null;
  return { value: Math.round((rated.reduce((a, r) => a + r.stars!, 0) / rated.length) * 10) / 10, count: rated.length };
}

export interface Variant {
  /** Unique option name, e.g. "أسود · 2" (what the cart and orders store). */
  label: string;
  stock: number;
  /** Only on sizes the niche always sells (alwaysInStock): the counted stock in the database, while `stock` is always enough. Never saved. */
  counted?: number;
  /** Set when the product comes in several colors. */
  color?: string;
  /** Size part of the option, when there is one. */
  size?: string;
  /** Price of this option when it differs from the product price (e.g. 1 kg vs 250 g). */
  price?: number;
  /** "Before" price shown struck through when this option is on sale (higher than the price). */
  compareAt?: number;
  /** Option values by the niche's option axes, e.g. { roast: "وسط", weight: "250 جم" }. */
  opts?: Record<string, string>;
  /** Label shown on the English site (the Arabic label stays the cart and order key). */
  labelEn?: string;
}

/** Bags really counted in stock (admin totals); a size that is always available counts what the database says. */
export const countedStock = (v: Variant) => v.counted ?? v.stock;

export const RIBBONS = ['new', 'bestseller', 'limited'] as const;
export type Ribbon = (typeof RIBBONS)[number];

export interface Product {
  id: string;
  niche: string;
  slug: string;
  sellerId: string;
  category: string;
  art: ArtKind;
  color: string;
  nameAr: string;
  leadAr: string;
  price: number;
  attributes: Record<string, string>;
  variants: Variant[];
  status?: 'live' | 'review' | 'hidden';
  /** Ribbon on cards and the product page (a sale ribbon shows by itself when an option has a "before" price). */
  ribbon?: Ribbon;
  priceConfirmedAt?: string;
  views: number;
  reviews: Review[];
  /** Photo addresses (Supabase Storage). Without photos the page shows a drawing. */
  images?: string[];
  faq: [string, string][];
  /** English texts for the English site; anything missing shows in Arabic. */
  en?: { name?: string; lead?: string; attributes?: Record<string, string>; faq?: [string, string][] };
  /** Wholesale price per option label, agreed with the seller (private: admin and payouts only). */
  cost?: Record<string, number>;
  /** Taste profile (coffee): tasting notes, a family from the niche's tasteFamilies, 1–5 scales. Only what the maker states. */
  profile?: { notes?: string[]; notesEn?: string[]; family?: string; scales?: Record<string, number> };
}

/** What the browser keeps in its cart. Prices are never trusted from here. */
export type CartLine =
  | { kind: 'item'; slug: string; variant: string; qty: number; choice?: Record<string, string> }
  | { kind: 'bundle'; id: string; variant: string; qty: number; choice?: Record<string, string> };

export interface PricedLine {
  key: string;
  title: string;
  by: string;
  art: ArtKind;
  color: string;
  qty: number;
  amount: number;
  isBundle: boolean;
  /** First product photo, if any. */
  image?: string;
  parts?: { art: ArtKind; color: string }[];
  /** Fewer in stock than asked: how many are left (0 = sold out). The order is refused until fixed. */
  left?: number;
}

/** One sellable unit inside an order, after bundles are expanded. */
export interface OrderItem {
  sellerId: string;
  productId: string;
  name: string;
  variant: string;
  qty: number;
  unitPrice: number;
  /** Wholesale cost for this unit (private: never sent to the browser). The seller is paid this. */
  unitCost?: number;
}

export interface Quote {
  lines: PricedLine[];
  items: OrderItem[];
  subtotal: number;
  bundleDiscount: number;
  promoDiscount: number;
  promoRejected?: string;
  wallet: number;
  shipping: number;
  /** Shipping the platform paid (free-shipping line or a manual order); missing on older orders. */
  shippingWaived?: number;
  total: number;
  depositRequired: boolean;
  deposit: number;
  problems: string[];
}
