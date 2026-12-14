"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { KineticHeading } from "@/components/motion/kinetic-heading";
import { LineReveal } from "@/components/motion/line-reveal";
import { ButtonLink, Eyebrow } from "@/components/ui/button";
import { site } from "@/lib/content";

/** "Since 1976": a giant year slides past behind the story as you scroll. */
export function HomeStory() {
  const root = useRef<HTMLElement>(null);
  const h = site.home;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".story-year",
          { xPercent: 18 },
          {
            xPercent: -28,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="origin-scene relative overflow-hidden px-5 py-28 md:px-10 md:py-44"
    >
      <p
        aria-hidden
        className="story-year pointer-events-none absolute top-1/2 left-0 -translate-y-1/2 font-display text-[38vw] leading-none whitespace-nowrap text-ink-3 select-none"
      >
        1976 — 1995
      </p>
      <div className="relative mx-auto grid max-w-[1800px] gap-10 md:grid-cols-12">
        <Eyebrow className="md:col-span-3 md:pt-4">{h.storyEyebrow}</Eyebrow>
        <div className="md:col-span-8 md:col-start-5">
          <KineticHeading
            text={h.storyTitle}
            accentWords={[3]}
            className="mb-10 max-w-[16ch] font-display text-[clamp(2.6rem,6vw,5.75rem)] leading-[0.95]"
          />
          <LineReveal className="mb-10 max-w-2xl text-xl leading-relaxed text-pretty text-ash-dim md:text-2xl">
            {h.storyBody}
          </LineReveal>
          <ButtonLink href="/about" variant="ghost" cursor="Read">
            {h.storyCta}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
