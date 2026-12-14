/**
 * Typed access to content/site-data.json — the single source of truth for
 * every word on the site. Components never hard-code copy; they read it here.
 */
import data from "@content/site-data.json";

export const content = data;
export const site = data.site;
export const company = data.company;

/** A scraped text block: the approved rewrite if present, else the original. */
type Copy = { original?: string | null; rewrite?: string | null };
export function copy(block: Copy | undefined | null): string {
  if (!block) return "";
  return block.rewrite ?? block.original ?? "";
}

export type Product = (typeof data.products)[number];
export type CategorySlug = "products" | "raw-materials";

export const products = data.products as Product[];
export const categories = data.productCategories as { slug: CategorySlug; name: string }[];

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

/** Text that describes a product, best source first (never placeholder text). */
export function productSummary(p: Product): string {
  return ("servicesLine" in p && p.servicesLine) || p.summary.original;
}

export const applications = data.company.productApplications.list;
export const facts = data.facts.items;

/** Contact helpers */
export const phones = data.company.contact.phones;
export const emails = data.company.contact.emails;
export const primaryAddress = data.company.location.addressVariants[0];
export const map = data.company.location.map;
export const whatsappUrl = `https://wa.me/${data.site.settings.whatsapp.number}`;
export const mapsLink = `https://www.google.com/maps/search/?api=1&query=${map.lat},${map.lng}`;
export const showPlaceholders = data.site.settings.showPlaceholders;
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || data.site.settings.siteUrl).replace(
  /\/$/,
  "",
);
