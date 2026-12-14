import { PageShell } from "@/components/page-shell";
import { PageHero } from "@/components/sections/page-hero";
import { LineReveal } from "@/components/motion/line-reveal";
import { TransitionLink } from "@/components/nav/transition-link";
import { Placeholder } from "@/components/ui/placeholder";
import { ButtonLink } from "@/components/ui/button";
import { ProductPhoto } from "@/components/products/product-photo";
import { content, copy, site } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(site.services.meta, "/services");

export default function ServicesPage() {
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
                <span className="font-mono text-xs text-ash-dim">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-display text-4xl leading-none transition-[color,transform] duration-500 ease-metal group-hover:translate-x-3 group-hover:text-copper md:text-6xl">
                  {o.name}
                </span>
                <span className="text-ash-dim md:text-lg">{o.original}</span>
                <span className="hidden w-32 text-copper md:block">
                  {o.productSlug && (
                    <ProductPhoto
                      slug={o.productSlug}
                      className="w-full opacity-40 transition-opacity duration-500 group-hover:opacity-100"
                    />
                  )}
                </span>
              </>
            );
            const cls =
              "group grid items-center gap-x-6 gap-y-3 py-8 md:grid-cols-[4rem_1.2fr_1fr_8rem] md:py-10";
            return (
              <li key={o.name} className="border-b border-line">
                {o.productSlug ? (
                  <TransitionLink
                    href={`/products/${o.productSlug}`}
                    data-cursor="View"
                    className={cls}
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
