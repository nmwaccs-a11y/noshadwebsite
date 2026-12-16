import { PageShell } from "@/components/page-shell";
import { HomeHero } from "@/components/sections/home/hero";
import { HomeProcess } from "@/components/sections/home/home-process";
import { HomeStory } from "@/components/sections/home/story";
import { ProductReel } from "@/components/sections/home/product-reel";
import { HomeQuality, HomeFacts, InstitutionQuote } from "@/components/sections/home/quality-facts";
import { Marquee } from "@/components/motion/marquee";
import { WireLine } from "@/components/motion/wire-line";
import { loadSite } from "@/lib/content-store";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const { site, company } = await loadSite();
  return pageMetadata(site.home.meta, "/", company.groupName);
}

export default async function HomePage() {
  const { applications, site } = await loadSite();
  return (
    <PageShell>
      <HomeHero />
      <WireLine />
      <HomeStory />
      <ProductReel />
      <Marquee items={applications} label={site.home.marqueeLabel} />
      <HomeProcess />
      <HomeQuality />
      <HomeFacts />
      <WireLine flip />
      <InstitutionQuote />
    </PageShell>
  );
}
