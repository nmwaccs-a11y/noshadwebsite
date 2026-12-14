import type { Metadata } from "next";
import {
  company,
  phones,
  emails,
  map,
  siteUrl,
  type Product,
  productSummary,
  site,
} from "@/lib/content";

/** Per-page metadata with canonical URL and Open Graph, from the content file. */
export function pageMetadata(meta: { title: string; description: string }, path: string): Metadata {
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: path },
    openGraph: { title: meta.title, description: meta.description, url: path },
    twitter: { title: meta.title, description: meta.description },
  };
}

const orgId = `${siteUrl}/#organization`;

/** Organization + LocalBusiness graph. Only facts from the scraped site. */
export function organizationJsonLd() {
  const address = {
    "@type": "PostalAddress",
    streetAddress: "Main Sheikhupura Road",
    addressLocality: "Gujranwala",
    addressRegion: "Punjab",
    addressCountry: "PK",
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: company.groupName,
        legalName: company.legalEntity,
        alternateName: company.alternateNames,
        url: siteUrl,
        foundingDate: String(company.founded),
        email: emails[0],
        telephone: phones[0].value,
        address,
        sameAs: [company.social.facebook],
      },
      {
        "@type": "LocalBusiness",
        "@id": `${siteUrl}/#localbusiness`,
        name: company.legalEntity,
        parentOrganization: { "@id": orgId },
        url: siteUrl,
        telephone: phones.map((p) => p.value),
        email: emails[0],
        address,
        geo: { "@type": "GeoCoordinates", latitude: map.lat, longitude: map.lng },
        hasMap: `https://www.google.com/maps/search/?api=1&query=${map.lat},${map.lng}`,
      },
    ],
  };
}

export function productJsonLd(p: Product) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: productSummary(p),
    category: p.category === "raw-materials" ? "Raw material" : "Copper product",
    material: "Copper",
    url: `${siteUrl}/products/${p.slug}`,
    image: `${siteUrl}/products/${p.slug}/opengraph-image`,
    brand: { "@type": "Brand", name: company.groupName },
    manufacturer: { "@id": orgId },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${siteUrl}${it.path}`,
    })),
  };
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // Escape "<" so content can never close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export const siteName = site.home.meta.title;
