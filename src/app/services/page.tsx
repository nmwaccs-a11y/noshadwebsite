import { ArrowUpRight } from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { PageHero } from "@/components/sections/page-hero";
import { LineReveal } from "@/components/motion/line-reveal";
import { TransitionLink } from "@/components/nav/transition-link";
import { Placeholder } from "@/components/ui/placeholder";
import { ButtonLink } from "@/components/ui/button";
import { ProductPhoto } from "@/components/products/product-photo";
import { copy } from "@/lib/content";
import { loadSite } from "@/lib/content-store";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const { site, company } = await loadSite();
  return pageMetadata(site.services.meta, "/services", company.groupName);
}

export default async function ServicesPage() {
  const { content, site } = await loadSite();
  const s = content.pages.services;
  return (
    <PageShell>
      <PageHero
        title={site.services.title}
        lead={copy(s.intro)}
        crumbs={[{ name: site.services.title, path: "/services" }]}
      />

      <section className="px-5 pb-24 md:px-10 md:pb-32">
        <ol className="services-grid mx-auto max-w-[1800px] border-t border-line">
          {s.offerings.map((o, i) => {
            const row = (
              <>
                <span className="service-number font-mono text-xs text-ash-dim">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="service-title flex items-center gap-[0.3em] font-display text-4xl leading-none md:text-[clamp(2rem,3.3vw,3.75rem)]">
                  {o.name}
                  {o.productSlug && (
                    <ArrowUpRight className="service-arrow" aria-hidden strokeWidth={1.5} />
                  )}
                </span>
                <span className="text-ash-dim md:text-lg">{o.original}</span>
                <ProductPhoto
                  slug={o.productSlug ?? "rods"}
                  className="service-photo"
                  sizes="(max-width: 767px) 94vw, 18vw"
                  alt=""
                />
              </>
            );
            const cls =
              "group grid items-center gap-x-6 gap-y-3 px-3 py-8 md:grid-cols-[2rem_1.2fr_1fr_18vw] md:px-5 md:py-10";
            return (
              <li key={o.name} data-reveal className="border-b border-line">
                {o.productSlug ? (
                  <TransitionLink
                    href={`/products/${o.productSlug}`}
                    data-cursor="View"
                    className={`service-choice ${cls}`}
                  >
                    {row}
                  </TransitionLink>
                ) : (
                  <div className={cls}>
                    {row}
                    {o.note && (
                      <Placeholder what={site.services.rodsPending} className="md:col-start-2" />
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <section className="px-5 pb-28 md:px-10 md:pb-40">
        <div className="mx-auto grid max-w-[1800px] gap-10 md:grid-cols-12">
          <div className="space-y-8 md:col-span-8 md:col-start-5">
            {s.closing.map((c, i) => (
              <LineReveal
                key={i}
                className={
                  i === 0
                    ? "font-display text-[clamp(1.8rem,3.4vw,3.2rem)] leading-[1.1]"
                    : "text-xl text-ash-dim"
                }
              >
                {copy(c)}
              </LineReveal>
            ))}
            <ButtonLink href="/contact" cursor="Quote">
              {site.products.quoteCta}
            </ButtonLink>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
