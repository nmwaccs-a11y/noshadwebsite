import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { PublicSite } from "@/components/providers/public-site";
import { JsonLd, organizationJsonLd } from "@/lib/seo";
import { loadSite } from "@/lib/content-store";
import "./globals.css";

const sans = localFont({
  variable: "--plex",
  src: [
    { path: "./type/ibm-plex-sans-latin-400-normal.woff2", weight: "400" },
    { path: "./type/ibm-plex-sans-latin-600-normal.woff2", weight: "600" },
  ],
});
const mono = localFont({
  variable: "--plex-mono",
  src: "./type/ibm-plex-mono-latin-500-normal.woff2",
  weight: "500",
});
const display = localFont({
  variable: "--anton",
  src: "./type/anton-latin-400-normal.woff2",
  weight: "400",
});
const accent = localFont({
  variable: "--bodoni",
  src: "./type/bodoni-moda-latin-500-italic.woff2",
  weight: "500",
  style: "italic",
});
export async function generateMetadata(): Promise<Metadata> {
  const { company, site, siteUrl } = await loadSite();
  return {
    metadataBase: new URL(siteUrl),
    title: { default: site.home.meta.title, template: `%s — ${company.groupName}` },
    description: site.home.meta.description,
    applicationName: company.groupName,
    openGraph: { type: "website", siteName: company.groupName, locale: "en_PK" },
    twitter: { card: "summary_large_image" },
    alternates: { canonical: "/" },
  };
}

export const viewport: Viewport = { themeColor: "#f4f2ec", colorScheme: "light" };

// Runs before first paint: decide whether the intro plays (first visit this
// session, motion allowed) so it never flashes for anyone else.
const introScript = String.raw`try{if(!/^\/admin(?:\/|$)/.test(location.pathname)&&!sessionStorage.getItem('noshad-intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.dataset.intro=''}catch(e){}`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { content } = await loadSite();
  return (
    <html
      lang="en-PK"
      className={`${sans.variable} ${mono.variable} ${display.variable} ${accent.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <JsonLd data={await organizationJsonLd()} />
      </head>
      <body>
        <PublicSite content={content}>{children}</PublicSite>
      </body>
    </html>
  );
}
