import type { MetadataRoute } from "next";
import { loadSite } from "@/lib/content-store";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { siteUrl } = await loadSite();
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/myadmin/", "/admin"] },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
