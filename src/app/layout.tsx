import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { SiteHeader } from "@/components/nav/site-header";
import { Cursor } from "@/components/cursor/cursor";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { Preloader } from "@/components/intro/preloader";
import { JsonLd, organizationJsonLd } from "@/lib/seo";
import { company, site, siteUrl } from "@/lib/content";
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
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: site.home.meta.title, template: `%s — ${company.groupName}` },
  description: site.home.meta.description,
  applicationName: company.groupName,
  openGraph: { type: "website", siteName: company.groupName, locale: "en_PK" },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#f4f2ec", colorScheme: "light" };

// Runs before first paint: decide whether the intro plays (first visit this
// session, motion allowed) so it never flashes for anyone else.
const introScript = `try{if(!sessionStorage.getItem('noshad-intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.dataset.intro=''}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-PK"
      className={`${sans.variable} ${mono.variable} ${display.variable} ${accent.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <JsonLd data={organizationJsonLd()} />
      </head>
      <body>
        <a
          href="#main"
          className="fixed top-3 left-3 z-[200] -translate-y-20 rounded-full bg-copper px-4 py-2 text-ink focus:translate-y-0"
        >
          Skip to content
        </a>
        <Preloader />
        <SmoothScroll>
          <SiteHeader />
          {children}
        </SmoothScroll>
        <Cursor />
        <ScrollReveal />
      </body>
    </html>
  );
}
