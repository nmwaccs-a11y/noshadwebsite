"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { TransitionLink } from "@/components/nav/transition-link";
import { ProductPhoto } from "@/components/products/product-photo";
import { KineticHeading } from "@/components/motion/kinetic-heading";
import { ButtonLink, Eyebrow } from "@/components/ui/button";
import { products, productSummary, site, categories } from "@/lib/content";

/**
 * Horizontal product reel. Desktop: the section pins and scroll drives it
 * sideways. Touch: a native swipeable row with scroll snapping.
 */
export function ProductReel() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const h = site.home;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const dist = () => el.scrollWidth - window.innerWidth + 80;
        const tween = gsap.to(el, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            pin: true,
            scrub: 0.8,
            start: "top top",
            end: () => `+=${dist()}`,
            invalidateOnRefresh: true,
          },
        });
        // Move the image inside a fixed frame so the edges stay covered.
        gsap.utils.toArray<HTMLElement>(".reel-card").forEach((card) => {
          gsap.fromTo(
            card.querySelector(".reel-art img"),
            { "--reel-zoom": 1.035 },
            {
              "--reel-zoom": 1,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                containerAnimation: tween,
                start: "left 85%",
                end: "center 50%",
                scrub: true,
              },
            },
          );
        });
      });
    },
    { scope: root },
  );

  const catName = (slug: string) => categories.find((c) => c.slug === slug)?.name ?? "";

  return (
    <section
      ref={root}
      aria-labelledby="reel-title"
      className="product-reel relative overflow-hidden py-20 lg:flex lg:items-center motion-safe:lg:h-svh motion-safe:lg:py-0"
    >
      <div
        ref={track}
        className="flex snap-x snap-mandatory [scrollbar-width:none] gap-5 overflow-x-auto px-5 pb-6 md:px-10 lg:pb-0 motion-safe:lg:snap-none motion-safe:lg:overflow-visible"
      >
        <div className="flex w-[80vw] shrink-0 snap-start flex-col justify-between gap-10 sm:w-[420px] lg:w-[34vw]">
          <div>
            <Eyebrow className="mb-6">{h.productsEyebrow}</Eyebrow>
            <span id="reel-title">
              <KineticHeading
                text={h.productsTitle}
                accentWords={[1]}
                className="font-display text-[clamp(3rem,6vw,6rem)] leading-[0.9]"
              />
            </span>
          </div>
          <ButtonLink href="/products" variant="ghost" cursor="View">
            {h.productsCta}
          </ButtonLink>
        </div>

        {products.map((p, i) => (
          <TransitionLink
            key={p.slug}
            href={`/products/${p.slug}`}
            data-cursor="View"
            className="reel-card group relative flex w-[82vw] shrink-0 snap-start flex-col overflow-hidden rounded-[28px] border border-line bg-ink-2 p-7 transition-colors duration-500 hover:border-copper/60 sm:w-[420px] lg:w-[min(35vw,68svh)] lg:min-w-[320px]"
          >
            <div className="flex items-start justify-between font-mono text-xs text-ash-dim">
              <span>
                0{i + 1} / 0{products.length}
              </span>
              <span className="tracking-[0.2em] uppercase">{catName(p.category)}</span>
            </div>
            <ProductPhoto
              slug={p.slug}
              className="reel-art"
              sizes="(max-width: 639px) 82vw, (max-width: 1023px) 420px, 35vw"
              alt=""
            />
            <div>
              <h3 className="mb-2 font-display text-4xl leading-none">{p.name}</h3>
              <p className="max-w-[34ch] text-sm text-ash-dim">{productSummary(p)}</p>
            </div>
          </TransitionLink>
        ))}
      </div>
    </section>
  );
}
