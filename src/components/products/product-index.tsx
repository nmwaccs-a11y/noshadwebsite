"use client";

import { useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { TransitionLink } from "@/components/nav/transition-link";
import { ProductPhoto } from "./product-photo";
import { productSummary, type CategorySlug } from "@/lib/content";
import { useWebsiteContent } from "@/components/providers/website-content";

type Filter = "all" | CategorySlug;
const noop = () => () => {};

export function ProductIndex() {
  const { categories, products, site } = useWebsiteContent();
  // ?category= is read from the URL on the client only (server snapshot is
  // empty), so the full list is prerendered for SEO; a click overrides it.
  const search = useSyncExternalStore(
    noop,
    () => window.location.search,
    () => "",
  );
  const fromUrl = new URLSearchParams(search).get("category");
  const [picked, setFilter] = useState<Filter | null>(null);
  const filter: Filter =
    picked ?? (categories.some((c) => c.slug === fromUrl) ? (fromUrl as CategorySlug) : "all");
  const reduce = useReducedMotion();

  const choose = (f: Filter) => {
    setFilter(f);
    const url = f === "all" ? "/products" : `/products?category=${f}`;
    window.history.replaceState(null, "", url);
  };

  const list = products.filter((p) => filter === "all" || p.category === filter);
  const tabs: { slug: Filter; name: string }[] = [
    { slug: "all", name: site.products.filterAll },
    ...categories,
  ];

  return (
    <div>
      <div role="group" aria-label="Filter products" className="mb-10 flex flex-wrap gap-2">
        {tabs.map((t) => {
          const count =
            t.slug === "all"
              ? products.length
              : products.filter((p) => p.category === t.slug).length;
          const on = filter === t.slug;
          return (
            <button
              key={t.slug}
              type="button"
              aria-pressed={on}
              onClick={() => choose(t.slug)}
              className={`relative h-11 rounded-full border px-5 text-sm transition-colors duration-300 ${
                on
                  ? "border-copper text-ink"
                  : "border-line text-ash-dim hover:border-ash/40 hover:text-ash"
              }`}
            >
              {on && (
                <motion.span
                  layoutId="filter-pill"
                  className="absolute inset-0 rounded-full bg-copper"
                  transition={
                    reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }
                  }
                />
              )}
              <span className="relative">
                {t.name} <sup className="font-mono text-[10px]">{count}</sup>
              </span>
            </button>
          );
        })}
      </div>

      <ul className="catalogue">
        <AnimatePresence initial={false} mode="popLayout">
          {list.map((p, i) => (
            <motion.li
              key={p.slug}
              layout={!reduce}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="border-b border-line"
            >
              <TransitionLink
                href={`/products/${p.slug}`}
                data-cursor="View"
                data-reveal
                className="group grid grid-cols-[auto_1fr_auto] items-center gap-x-5 gap-y-2 py-7 md:grid-cols-[4rem_1.3fr_1fr_10rem_auto] md:py-9"
              >
                <ProductPhoto
                  slug={p.slug}
                  className="catalogue-photo"
                  alt=""
                  sizes="(max-width: 690px) 100vw, 50vw"
                />
                <span className="font-mono text-xs text-ash-dim">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-display text-4xl leading-none transition-[color,transform] duration-500 ease-metal group-hover:translate-x-3 group-hover:text-copper md:text-6xl">
                  {p.name}
                </span>
                <span className="col-span-3 row-start-2 max-w-md text-sm text-ash-dim md:col-span-1 md:row-start-auto">
                  {productSummary(p)}
                </span>
                <span className="hidden font-mono text-xs tracking-[0.15em] text-ash-dim uppercase md:block">
                  {categories.find((c) => c.slug === p.category)?.name}
                </span>
                <span className="col-start-3 row-start-1 grid size-12 place-items-center rounded-full border border-line transition-colors duration-300 group-hover:border-copper group-hover:bg-copper group-hover:text-ink md:col-start-auto md:row-start-auto">
                  <ArrowUpRight size={18} aria-hidden />
                </span>
              </TransitionLink>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
