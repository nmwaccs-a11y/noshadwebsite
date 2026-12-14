import type { MetadataRoute } from "next";
import { products, siteUrl } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "",
    "/about",
    "/about/ceo-message",
    "/about/team",
    "/products",
    "/manufacturing",
    "/services",
    "/careers",
    "/contact",
  ];
  return [
    ...pages.map((p) => ({
      url: `${siteUrl}${p || "/"}`,
      changeFrequency: "monthly" as const,
      priority: p === "" ? 1 : 0.7,
    })),
    ...products.map((p) => ({
      url: `${siteUrl}/products/${p.slug}`,
      images: [siteUrl + "/copper/" + p.slug + ".webp"],
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
