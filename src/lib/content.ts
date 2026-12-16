import data from "@content/site-data.json";

export const baseContent = data;
export type SiteContent = typeof data;
export type Product = SiteContent["products"][number];
export type CategorySlug = "products" | "raw-materials";

type Copy = { original?: string | null; rewrite?: string | null };

export function copy(block: Copy | undefined | null): string {
  return block?.rewrite ?? block?.original ?? "";
}

export function productSummary(p: Product): string {
  return p.overview;
}

export function contentModel(content: SiteContent) {
  const { site, company, products } = content;
  const { phones, emails } = company.contact;
  const { map, addressVariants } = company.location;

  return {
    content,
    site,
    company,
    products,
    categories: content.productCategories as { slug: CategorySlug; name: string }[],
    getProduct: (slug: string) => products.find((product) => product.slug === slug),
    applications: company.productApplications.list,
    facts: content.facts.items,
    phones,
    emails,
    primaryAddress: addressVariants[0],
    map,
    whatsappUrl: `https://wa.me/${site.settings.whatsapp.number}`,
    mapsLink: `https://www.google.com/maps/search/?api=1&query=${map.lat},${map.lng}`,
    showPlaceholders: site.settings.showPlaceholders,
    siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || site.settings.siteUrl).replace(/\/$/, ""),
  };
}
