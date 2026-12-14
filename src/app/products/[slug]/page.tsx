import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { PageHero } from "@/components/sections/page-hero";
import { ProductViewer } from "@/components/three/lazy";
import { Placeholder } from "@/components/ui/placeholder";
import { ButtonLink, Eyebrow } from "@/components/ui/button";
import { TransitionLink } from "@/components/nav/transition-link";
import {
  applications,
  categories,
  getProduct,
  products,
  productSummary,
  site,
} from "@/lib/content";
import { JsonLd, pageMetadata, productJsonLd } from "@/lib/seo";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return {};
  return pageMetadata(
    {
      title: p.name,
      description: `${productSummary(p)} ${p.name} from Noshad Group, Gujranwala, Pakistan. Request a quote.`,
    },
    `/products/${p.slug}`,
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
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();

  const s = site.products;
  const idx = products.indexOf(p);
  const next = products[(idx + 1) % products.length];
  const category = categories.find((c) => c.slug === p.category)?.name ?? "";
  const note = "note" in p ? (p.note as string) : null;
  const specNote =
    typeof p.specs === "string" ? p.specs.replace(/^NEEDS_CLIENT_INPUT\s*—?\s*/, "") : "";

  return (
    <>
      <JsonLd data={productJsonLd(p)} />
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
        <div className="mx-auto grid max-w-[1800px] gap-12 lg:grid-cols-12">
          <div className="relative h-[62svh] min-h-[380px] overflow-hidden rounded-[28px] border border-line bg-[#101012] lg:sticky lg:top-24 lg:col-span-7 lg:h-[calc(100svh-8rem)]">
            <ProductViewer slug={p.slug} label={p.name} />
            <p className="pointer-events-none absolute bottom-5 left-6 font-mono text-[11px] tracking-[0.2em] text-white uppercase">
              {s.dragHint} · {s.illustrationNote}
            </p>
          </div>

          <div className="space-y-14 lg:col-span-5">
            <div>
              <p className="mb-6 font-display text-3xl leading-tight md:text-4xl">
                {p.summary.original}
              </p>
              {"servicesLine" in p && p.servicesLine && p.servicesLine !== p.summary.original && (
                <p className="text-lg text-ash-dim">{p.servicesLine}</p>
              )}
              {note && (
                <Placeholder className="mt-6" what={note.replace(/NEEDS CLIENT INPUT:?\s*/, "")} />
              )}
            </div>

            <div>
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
              <Placeholder what={specNote ? `${s.pendingSpecs}. ${specNote}` : s.pendingSpecs} />
            </div>

            <div>
              <Eyebrow className="mb-5">{s.applicationsTitle}</Eyebrow>
              <ul className="flex flex-wrap gap-2">
                {applications.map((a) => (
                  <li
                    key={a}
                    className="rounded-full border border-line px-4 py-2 text-sm text-ash-dim"
                  >
                    {a}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap gap-3">
              <ButtonLink href={`/contact?product=${p.slug}`} cursor="Quote">
                {s.quoteCta}
              </ButtonLink>
              <ButtonLink href="/products" variant="ghost">
                {s.allProducts}
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <TransitionLink
        href={`/products/${next.slug}`}
        data-cursor="Next"
        className="group block border-t border-line px-5 py-20 md:px-10 md:py-28"
      >
        <span className="mx-auto block max-w-[1800px]">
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
