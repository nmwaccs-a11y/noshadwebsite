import { Suspense } from "react";
import { PageShell } from "@/components/page-shell";
import { PageHero } from "@/components/sections/page-hero";
import { ProductIndex } from "@/components/products/product-index";
import { ButtonLink } from "@/components/ui/button";
import { LineReveal } from "@/components/motion/line-reveal";
import { loadSite } from "@/lib/content-store";
import { pageMetadata, JsonLd, catalogueJsonLd } from "@/lib/seo";

export async function generateMetadata() {
  const { site, company } = await loadSite();
  return pageMetadata(site.products.meta, "/products", company.groupName);
}

export default async function ProductsPage() {
  const { site } = await loadSite();
  const s = site.products;
  return (
    <PageShell>
      <JsonLd data={await catalogueJsonLd()} />
      <PageHero title={s.title} lead={s.lead} crumbs={[{ name: s.title, path: "/products" }]} />
      <section className="px-5 pb-24 md:px-10 md:pb-32">
        <div className="mx-auto max-w-[1800px]">
          {/* The filter reads ?category=, so it renders inside Suspense. */}
          <Suspense fallback={null}>
            <ProductIndex />
          </Suspense>
          <div
            data-reveal
            className="mt-20 flex flex-col items-start justify-between gap-8 rounded-[28px] border border-line bg-ink-2 p-8 md:flex-row md:items-center md:p-12"
          >
            <LineReveal className="max-w-xl font-display text-3xl leading-tight md:text-4xl">
              {s.customLine}
            </LineReveal>
            <ButtonLink href="/contact" cursor="Quote">
              {s.quoteCta}
            </ButtonLink>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
