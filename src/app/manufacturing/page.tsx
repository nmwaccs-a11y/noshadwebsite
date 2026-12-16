import { PageShell } from "@/components/page-shell";
import { PageHero } from "@/components/sections/page-hero";
import { ProcessStory } from "@/components/sections/manufacturing/process-story";
import { KineticHeading } from "@/components/motion/kinetic-heading";
import { LineReveal } from "@/components/motion/line-reveal";
import { WireLine } from "@/components/motion/wire-line";
import { Placeholder } from "@/components/ui/placeholder";
import { ButtonLink, Eyebrow } from "@/components/ui/button";
import { copy } from "@/lib/content";
import { loadSite } from "@/lib/content-store";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const { site, company } = await loadSite();
  return pageMetadata(site.manufacturing.meta, "/manufacturing", company.groupName);
}

export default async function ManufacturingPage() {
  const { content, site } = await loadSite();
  const m = site.manufacturing;
  const lab = content.quality.laboratory;
  return (
    <PageShell>
      <PageHero
        title={m.title}
        lead={m.lead}
        crumbs={[{ name: m.title, path: "/manufacturing" }]}
        accentWords={[2]}
      />
      <ProcessStory steps={m.steps} pending={m.stepPending} />
      <WireLine />

      <section className="relative overflow-hidden px-5 pb-28 md:px-10 md:pb-40">
        <div
          aria-hidden
          className="pointer-events-none absolute top-0 left-[-20%] size-[70vw] rounded-full bg-[radial-gradient(circle,rgb(111_174_155_/_0.13),transparent_65%)]"
        />
        <div className="relative mx-auto grid max-w-[1800px] gap-10 md:grid-cols-12">
          <Eyebrow className="md:col-span-3 md:pt-4">{m.labTitle}</Eyebrow>
          <div className="md:col-span-8 md:col-start-5">
            <KineticHeading
              text={site.home.qualityTitle}
              accentWords={[2]}
              className="mb-8 font-display text-[clamp(3rem,8vw,8rem)] leading-[0.9]"
            />
            <LineReveal className="mb-10 max-w-2xl text-xl text-ash-dim md:text-2xl">
              {copy(lab)}
            </LineReveal>
            <Placeholder what={m.labPending} className="mb-12 max-w-xl" />
            <ButtonLink href="/contact" cursor="Quote">
              {site.products.quoteCta}
            </ButtonLink>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
