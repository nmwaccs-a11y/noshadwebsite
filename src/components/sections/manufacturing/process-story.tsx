"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { ProductPhoto } from "@/components/products/product-photo";
import { Placeholder } from "@/components/ui/placeholder";

type Step = { key: string; title: string };
const art: Record<string, string> = {
  furnace: "copper-furnace",
  ingot: "copper-ingot",
  drawing: "copper-wire",
  enameling: "enameled-copper-wire",
  lab: "lab",
};

/**
 * Pinned process story (desktop): the section holds still while scroll
 * advances through each stage, and a copper progress wire fills alongside.
 * Mobile and reduced motion: a plain vertical sequence.
 */
export function ProcessStory({ steps, pending }: { steps: Step[]; pending: string }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const panels = gsap.utils.toArray<HTMLElement>(".ps-step");
        gsap.set(panels.slice(1), { autoAlpha: 0, yPercent: 12 });
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            pin: true,
            start: "top top",
            end: () => `+=${window.innerHeight * (steps.length - 0.5)}`,
            scrub: 0.6,
          },
        });
        tl.to(".ps-progress", { scaleY: 1, ease: "none", duration: steps.length - 1 }, 0);
        // Theme accent (the site blue), read once so GSAP can tween to a real colour.
        const accent = getComputedStyle(document.documentElement)
          .getPropertyValue("--copper")
          .trim();
        panels.forEach((panel, i) => {
          if (i === 0) return;
          tl.to(panels[i - 1], { autoAlpha: 0, yPercent: -12, duration: 0.4 }, i - 0.5).to(
            panel,
            { autoAlpha: 1, yPercent: 0, duration: 0.4 },
            i - 0.3,
          );
          tl.to(`.ps-dot-${i}`, { backgroundColor: accent, scale: 1.3, duration: 0.2 }, i - 0.3);
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-label="Manufacturing process"
      className="relative motion-safe:lg:h-svh motion-safe:lg:overflow-hidden"
    >
      <div className="mx-auto grid h-full max-w-[1800px] gap-10 px-5 py-16 md:px-10 lg:items-center motion-safe:lg:grid-cols-[auto_1fr] motion-safe:lg:py-0">
        {/* progress wire */}
        <div aria-hidden className="relative hidden h-[60vh] w-px bg-line motion-safe:lg:block">
          <div className="ps-progress absolute inset-0 origin-top scale-y-0 bg-gradient-to-b from-copper-hot via-copper to-oxide" />
          {steps.map((s, i) => (
            <span
              key={s.key}
              className={`ps-dot-${i} absolute left-1/2 size-3 -translate-x-1/2 rounded-full ${i === 0 ? "bg-copper" : "bg-ink-3"}`}
              style={{ top: `${(i / (steps.length - 1)) * 100}%` }}
            />
          ))}
        </div>

        <ol className="relative grid gap-20 motion-safe:lg:block motion-safe:lg:h-[70vh]">
          {steps.map((s, i) => (
            <li
              key={s.key}
              className="ps-step grid items-center gap-10 lg:grid-cols-2 motion-safe:lg:absolute motion-safe:lg:inset-0"
            >
              <div>
                <p className="mb-5 font-mono text-sm text-copper">
                  {String(i + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
                </p>
                <h2 className="mb-8 font-display text-[clamp(3.4rem,8vw,8.5rem)] leading-[0.9]">
                  {s.title}
                </h2>
                <Placeholder what={pending} className="max-w-md" />
              </div>
              <ProductPhoto
                slug={art[s.key]}
                placement={"steps." + s.key}
                className="mx-auto w-full max-w-[min(840px,105svh)] text-copper"
              />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
