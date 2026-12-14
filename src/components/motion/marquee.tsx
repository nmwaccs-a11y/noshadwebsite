"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Endless kinetic marquee. Scroll velocity speeds it up and skews it, so the
 * type feels like wire being pulled through a die. Reduced motion: static row.
 */
export function Marquee({ items, label }: { items: string[]; label?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        // Track holds two identical halves; moving -50% loops seamlessly.
        const loop = gsap.to(el, { xPercent: -50, ease: "none", duration: 40, repeat: -1 });
        const touch = matchMedia("(pointer: coarse)").matches;
        const resetSpeed = gsap.quickTo(loop, "timeScale", { duration: 1.2, ease: "power2.out" });
        const skewTo = gsap.quickTo(el, "skewX", { duration: 0.5, ease: "power3.out" });
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => loop.paused(!self.isActive),
          onUpdate: (self) => {
            const v = self.getVelocity();
            loop.timeScale(1 + Math.min(Math.abs(v) / 300, touch ? 1.5 : 6));
            skewTo(gsap.utils.clamp(-8, 8, v / -250));
            resetSpeed(1, loop.timeScale());
          },
        });
        loop.paused(!st.isActive);
        return () => st.kill();
      });
    },
    { scope: root },
  );

  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {items.map((item) => (
        <li key={item} className="flex items-center">
          <span className="px-6 font-display text-[clamp(2.5rem,7vw,6.5rem)] leading-none whitespace-nowrap">
            {item}
          </span>
          <span
            aria-hidden
            className="size-3 rounded-full bg-copper shadow-[0_0_18px_4px] shadow-copper/50"
          />
        </li>
      ))}
    </ul>
  );

  return (
    <section ref={root} aria-label={label} className="overflow-hidden border-y border-line py-10">
      {label && (
        <p className="mb-6 px-6 font-mono text-xs tracking-[0.25em] text-ash-dim uppercase md:px-10">
          {label}
        </p>
      )}
      <div ref={track} className="flex w-max will-change-transform">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}
