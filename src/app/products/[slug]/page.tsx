import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { PageHero } from "@/components/sections/page-hero";
import { Placeholder } from "@/components/ui/placeholder";
import { ButtonLink, Eyebrow } from "@/components/ui/button";
import { TransitionLink } from "@/components/nav/transition-link";
import { LineReveal } from "@/components/motion/line-reveal";
import { productSummary } from "@/lib/content";
import { loadSite } from "@/lib/content-store";
import { baseContent } from "@/lib/content";
import { JsonLd, pageMetadata, productJsonLd } from "@/lib/seo";

// The shared layout reads the URL (header state, admin check). When a publish
// from /admin revalidates this dynamic route, that can't be part of a static
// shell, so let the route render on request instead of failing.
export const instant = false;

export function generateStaticParams() {
  return baseContent.products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { getProduct, company } = await loadSite();
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return {};
  return pageMetadata(
    {
      title: p.searchTitle,
      description:
        productSummary(p) + " Contact Noshad Metal Works in Gujranwala, Pakistan, for details.",
    },
    `/products/${p.slug}`,
    company.groupName,
  );
}

/**
 * The shell (header, footer, transition) is shared by every product URL;
 * only the part that reads `params` sits behind Suspense, so navigation
 * between products stays instant. Known slugs are still fully prerendered.
 */
export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <PageShell>
      <Suspense fallback={<div className="min-h-svh" />}>
        <ProductDetails params={params} />
      </Suspense>
    </PageShell>
  );
}

async function ProductDetails({ params }: Pick<PageProps<"/products/[slug]">, "params">) {
  const { categories, getProduct, products, site } = await loadSite();
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();

  const s = site.products;
  const furnace = p.slug === "copper-furnace";
  const idx = products.indexOf(p);
  const next = products[(idx + 1) % products.length];
  const category = categories.find((c) => c.slug === p.category)?.name ?? "";
  const note = "note" in p ? (p.note as string) : null;
  const specNote =
    typeof p.specs === "string" ? p.specs.replace(/^NEEDS_CLIENT_INPUT\s*—?\s*/, "") : "";

  return (
    <>
      {!furnace && <JsonLd data={await productJsonLd(p)} />}
      <PageHero
        title={p.name}
        crumbs={[
          { name: s.title, path: "/products" },
          { name: p.name, path: `/products/${p.slug}` },
        ]}
        accentWords={[p.name.split(" ").length - 1]}
      >
        <p className="mt-6 font-mono text-xs tracking-[0.2em] text-copper uppercase">{category}</p>
      </PageHero>

      <section className="px-5 pb-24 md:px-10 md:pb-36">
        <div className="mx-auto grid max-w-[1800px] gap-12 lg:grid-cols-2 lg:gap-x-[6vw]">
          <div>
            <LineReveal className="mb-6 font-display text-3xl leading-tight md:text-4xl">
              {productSummary(p)}
            </LineReveal>
            <LineReveal className="text-lg text-ash-dim">{p.buyerGuide}</LineReveal>
            {note && (
              <Placeholder className="mt-6" what={note.replace(/NEEDS CLIENT INPUT:?\s*/, "")} />
            )}
          </div>

          <div className="space-y-12 lg:row-span-2">
            {!furnace && (
              <div data-reveal>
                <Eyebrow className="mb-5">{s.specsTitle}</Eyebrow>
                <dl className="mb-5 divide-y divide-line border-y border-line font-mono text-sm">
                  {[
                    ["Material", "Copper"],
                    ["Category", category],
                    ["Sizes", s.sizesValue],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-6 py-3.5">
                      <dt className="text-ash-dim">{k}</dt>
                      <dd className="text-right">{v}</dd>
                    </div>
                  ))}
                </dl>
                {typeof p.specs === "string" &&
                p.specs.trim() &&
                !p.specs.startsWith("NEEDS_CLIENT_INPUT") ? (
                  <p className="whitespace-pre-line text-ash-dim">{p.specs}</p>
                ) : (
                  <Placeholder
                    what={specNote ? `${s.pendingSpecs}. ${specNote}` : s.pendingSpecs}
                  />
                )}
              </div>
            )}

            <div data-reveal>
              <Eyebrow className="mb-5">{s.applicationsTitle}</Eyebrow>
              <ul className="flex flex-wrap gap-2">
                {p.uses.map((a) => (
                  <li
                    key={a}
                    className="rounded-full border border-line px-4 py-2 text-sm text-ash-dim"
                  >
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div
            data-reveal
            style={{ "--ri": 2 } as React.CSSProperties}
            className="flex flex-wrap items-start gap-3 lg:col-start-1 lg:row-start-2"
          >
            <ButtonLink href={furnace ? "/contact" : `/contact?product=${p.slug}`} cursor="Quote">
              {furnace ? "Contact us" : s.quoteCta}
            </ButtonLink>
            <ButtonLink href="/manufacturing" variant="ghost">
              {site.manufacturing.title}
            </ButtonLink>
            <ButtonLink href="/products" variant="ghost">
              {s.allProducts}
            </ButtonLink>
          </div>
        </div>
      </section>

      <TransitionLink
        href={`/products/${next.slug}`}
        data-cursor="Next"
        className="group block border-t border-line px-5 py-20 md:px-10 md:py-28"
      >
        <span data-reveal className="mx-auto block max-w-[1800px]">
          <span className="mb-4 block font-mono text-xs tracking-[0.2em] text-ash-dim uppercase">
            {s.nextProduct}
          </span>
          <span className="block font-display text-[clamp(3rem,9vw,9rem)] leading-none transition-[color,transform] duration-700 ease-metal group-hover:translate-x-4 group-hover:text-copper">
            {next.name} →
          </span>
        </span>
      </TransitionLink>
    </>
  );
}
