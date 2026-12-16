import type { Metadata } from "next";
import { type Product, productSummary } from "@/lib/content";
import { loadSite } from "@/lib/content-store";

/** Per-page metadata with canonical URL and Open Graph, from the content file. */
export function pageMetadata(
  meta: { title: string; description: string },
  path: string,
  groupName: string,
): Metadata {
  const title = meta.title + " | Noshad Metal Works";
  const description = meta.description;
  const productPage = path.startsWith("/products/");
  const images = [
    {
      url: (productPage ? path : "") + "/opengraph-image",
      width: 1200,
      height: 630,
      alt: productPage ? meta.title : "Noshad Metal Works, Gujranwala, Pakistan",
    },
  ];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      images,
      title,
      description,
      url: path,
      siteName: groupName,
      type: "website",
      locale: "en_PK",
    },
    twitter: { images, card: "summary_large_image", title, description },
    robots: {
      index: true,
      follow: true,
      googleBot: { "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
  };
}

/** Organization + LocalBusiness graph. Only facts from the scraped site. */
export async function organizationJsonLd() {
  const { company, primaryAddress, phones, emails, map, siteUrl } = await loadSite();
  const orgId = `${siteUrl}/#organization`;
  const address = {
    "@type": "PostalAddress",
    streetAddress: primaryAddress,
    addressLocality: company.location.city,
    addressRegion: "Punjab",
    addressCountry: "PK",
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": siteUrl + "/#website",
        url: siteUrl + "/",
        name: "Noshad Metal Works",
        alternateName: company.groupName,
        inLanguage: "en-PK",
        publisher: { "@id": orgId },
      },
      {
        "@type": "Organization",
        "@id": orgId,
        name: company.groupName,
        logo: siteUrl + "/copper/nmwlogo.jpg",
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
        alternateName: "Noshad Metal Works",
        image: siteUrl + "/copper/stock.webp",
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

export async function productJsonLd(p: Product) {
  const { company, siteUrl } = await loadSite();
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: productSummary(p),
    category: p.category === "raw-materials" ? "Raw material" : "Copper product",
    material: "Copper",
    url: `${siteUrl}/products/${p.slug}`,
    image: `${siteUrl}/copper/${p.slug}.webp`,
    brand: { "@type": "Brand", name: company.groupName },
    manufacturer: { "@id": siteUrl + "/#localbusiness" },
  };
}

export async function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  const { siteUrl } = await loadSite();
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

export async function catalogueJsonLd() {
  const { products, siteUrl } = await loadSite();
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Copper products from Noshad Metal Works",
    itemListElement: products.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.name,
      url: siteUrl + "/products/" + p.slug,
    })),
  };
}
