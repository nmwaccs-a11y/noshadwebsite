import { ProductCloseup } from "@/components/products/product-closeup";
import { ProductPhoto } from "@/components/products/product-photo";
import { pageImages, pageKeyFor } from "@/lib/media";
import type { ReactNode } from "react";
import { KineticHeading } from "@/components/motion/kinetic-heading";
import { TransitionLink } from "@/components/nav/transition-link";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo";

type Crumb = { name: string; path: string };

/** Opening scene for inner pages: breadcrumb, kinetic title, lead. */
export async function PageHero({
  title,
  lead,
  crumbs,
  accentWords = [],
  children,
}: {
  title: string;
  lead?: string;
  crumbs: Crumb[];
  accentWords?: number[];
  children?: ReactNode;
}) {
  const path = crumbs[crumbs.length - 1].path;
  // Each page's top image can be replaced or removed in /admin (media.pages).
  const pageKey = pageKeyFor(path);
  const image = pageKey ? pageImages[pageKey].image : path.split("/").pop()!;
  const trail = [{ name: "Home", path: "/" }, ...crumbs];
  return (
    <section className="inside-cover">
      <JsonLd data={await breadcrumbJsonLd(trail)} />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[60vh] w-[90vw] -translate-x-1/2 bg-[radial-gradient(50%_50%_at_50%_0%,rgb(217_135_78_/_0.14),transparent_70%)]"
      />
      <div className="inside-copy">
        <nav aria-label="Breadcrumb" className="mb-10">
          <ol className="flex flex-wrap items-center gap-2 font-mono text-xs tracking-[0.15em] text-ash-dim uppercase">
            {trail.map((c, i) => (
              <li key={c.path} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden className="h-px w-5 bg-copper" />}
                {i < trail.length - 1 ? (
                  <TransitionLink href={c.path} className="link-wire hover:text-ash">
                    {c.name}
                  </TransitionLink>
                ) : (
                  <span aria-current="page" className="text-ash">
                    {c.name}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <KineticHeading
          as="h1"
          immediate
          text={title}
          accentWords={
            accentWords.length
              ? accentWords
              : title.includes(" ")
                ? [title.split(" ").length - 1]
                : []
          }
          className="max-w-[14ch] font-display text-[clamp(3.4rem,9vw,9rem)] leading-[0.9] tracking-[-0.015em]"
        />
        {lead && (
          <p className="mt-8 max-w-xl text-lg text-pretty text-ash-dim md:text-xl">{lead}</p>
        )}
        {children}
      </div>
      {path.startsWith("/products/") ? (
        <ProductCloseup slug={image} name={title} />
      ) : (
        <ProductPhoto
          slug={image}
          placement={pageKey && "pages." + pageKey}
          className="inside-photo"
          eager
        />
      )}
    </section>
  );
}
