"use client";

import { ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { TransitionLink } from "@/components/nav/transition-link";
import { ProductPhoto } from "@/components/products/product-photo";
import { KineticHeading } from "@/components/motion/kinetic-heading";
import { ButtonLink, Eyebrow } from "@/components/ui/button";
import { productSummary } from "@/lib/content";
import { useWebsiteContent } from "@/components/providers/website-content";

/**
 * Short screens and reduced motion use native swipe and scroll snapping.
 */
export function ProductReel() {
  const { products, site, categories } = useWebsiteContent();
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const h = site.home;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-height: 620px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const touch = matchMedia("(pointer: coarse)").matches;
        el.scrollLeft = 0;
        // Travel until the last card's right edge sits one gutter from the
        // screen edge (the gutter is the track's own side padding).
        const dist = () => {
          const last = el.lastElementChild as HTMLElement;
          const pad = parseFloat(getComputedStyle(el).paddingLeft);
          return Math.max(0, last.offsetLeft + last.offsetWidth + pad - window.innerWidth);
        };
        const tween = gsap.to(el, {
          onUpdate() {
            root.current?.style.setProperty("--travel", String(0.12 + 0.88 * this.progress()));
          },
          x: () => -dist(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            pin: true,
            scrub: touch ? 0.28 : 0.8,
            anticipatePin: 1,
            start: "top top",
            end: () => `+=${dist()}`,
            invalidateOnRefresh: true,
          },
        });
        if (touch) return;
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
    <section ref={root} aria-labelledby="reel-title" className="product-reel">
      <div className="range-head">
        <div>
          <Eyebrow>{h.productsEyebrow}</Eyebrow>
          <div id="reel-title">
            <KineticHeading text={h.productsTitle} accentWords={[1]} className="font-display" />
          </div>
        </div>
        <ButtonLink href="/products" variant="ghost" cursor="View">
          {h.productsCta}
        </ButtonLink>
      </div>
      <div ref={track} className="range-track">
        {products.map((p, i) => (
          <TransitionLink
            key={p.slug}
            href={"/products/" + p.slug}
            data-cursor="View"
            className="reel-card"
          >
            <ProductPhoto
              slug={p.slug}
              className="reel-art"
              sizes="(max-width: 640px) 82vw, (max-width: 1050px) 44vw, 32vw"
              alt=""
            />
            <div className="range-caption">
              <div className="range-index">
                0{i + 1} <span /> {catName(p.category)}
              </div>
              <h3 className="font-display">{p.name}</h3>
              <p>{productSummary(p)}</p>
              <span className="range-open" aria-hidden>
                <ArrowUpRight />
                <ArrowUpRight />
              </span>
            </div>
          </TransitionLink>
        ))}
      </div>
      <div className="range-progress" aria-hidden>
        <span />
      </div>
    </section>
  );
}
