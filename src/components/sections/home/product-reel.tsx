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
        // Each photograph grows as it reaches the centre of the screen.
        gsap.utils.toArray<HTMLElement>(".reel-card").forEach((card) => {
          gsap.fromTo(
            card.querySelector(".reel-art"),
            { scale: 0.88, opacity: 0.6 },
            {
              scale: 1,
              opacity: 1,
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
      className="product-reel relative overflow-hidden py-20 lg:flex lg:h-svh lg:items-center lg:py-0"
    >
      <div
        ref={track}
        className="flex snap-x snap-mandatory [scrollbar-width:none] gap-5 overflow-x-auto px-5 pb-6 md:px-10 lg:snap-none lg:overflow-visible lg:pb-0"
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
            className="reel-card group relative flex h-[62svh] min-h-[420px] w-[80vw] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[28px] border border-line bg-ink-2 p-7 transition-colors duration-500 hover:border-copper/60 sm:w-[420px] lg:h-[70vh] lg:w-[30vw]"
          >
            <div className="flex items-start justify-between font-mono text-xs text-ash-dim">
              <span>
                0{i + 1} / 0{products.length}
              </span>
              <span className="tracking-[0.2em] uppercase">{catName(p.category)}</span>
            </div>
            <ProductPhoto
              slug={p.slug}
              className="reel-art mx-auto w-full max-w-full text-copper transition-transform duration-700 ease-metal group-hover:scale-105 group-hover:-rotate-2"
            />
            <div>
              <h3 className="mb-2 font-display text-4xl leading-none">{p.name}</h3>
              <p className="max-w-[34ch] text-sm text-ash-dim">{productSummary(p)}</p>
            </div>
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(70%_60%_at_50%_100%,rgb(217_135_78_/_0.18),transparent_70%)] opacity-0 transition-opacity duration-700 group-hover:opacity-100"
            />
          </TransitionLink>
        ))}
      </div>
    </section>
  );
}
