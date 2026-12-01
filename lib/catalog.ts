/** The shop's products and offers. They live in public/data/catalog.js, edited from /admin. */

export const CATALOG_FILE = "public/data/catalog.js";

export const COLLECTIONS = [
  { id: "laddus", name: "Laddus" },
  { id: "chikkies", name: "Chikkies" },
  { id: "ariselu", name: "Ariselu" },
  { id: "spicy-munchies", name: "Spicy Munchies" },
] as const;

export const PACK_SIZES = [
  { id: "250g", label: "250 g" },
  { id: "500g", label: "500 g" },
  { id: "750g", label: "750 g" },
  { id: "1kg", label: "1 kg" },
] as const;

export type Product = {
  id: string;
  name: string;
  collection: string;
  short: string;
  /** Small label on the card, e.g. "New". Empty = none. */
  badge: string;
  /** Site-relative photo path, e.g. img/products/x.webp (no leading slash). */
  img: string;
  /** Pack sizes this product is sold in (ids from PACK_SIZES). Missing or empty = every size.
   * Prices are never shown on the site: they are agreed with the customer on WhatsApp. */
  sizes?: string[];
};

export type Offer = {
  id: string;
  text: string;
  /** Last day the offer is shown (YYYY-MM-DD). Empty = until removed. */
  until: string;
  active: boolean;
};

export type HeroSlide = { id: string; image: string; eyebrow: string; title: string; body: string; video?: string };
export type Catalog = { products: Product[]; offers: Offer[]; hero?: HeroSlide[]; ingredients?: string[] };

const PREFIX = "window.NB_CATALOG = ";

export function parseCatalog(file: string | null): Catalog {
  if (!file) return { products: [], offers: [] };
  const body = file.trim().replace(/;$/, "");
  if (!body.startsWith(PREFIX)) throw new Error("catalog.js has an unexpected format.");
  const c = JSON.parse(body.slice(PREFIX.length)) as Partial<Catalog>;
  return { products: c.products ?? [], offers: c.offers ?? [], hero: c.hero ?? [], ingredients: c.ingredients ?? [] };
}

export function serializeCatalog(c: Catalog): string {
  return `${PREFIX}${JSON.stringify(c, null, 2)};\n`;
}
