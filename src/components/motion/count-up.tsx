"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Counts up to a real figure when scrolled into view. Only use figures that
 * exist in content/site-data.json `facts` — never invented statistics.
 * Years count from a nearby start so "1976" reads as a year, not a total.
 */
export function CountUp({ value, isYear = false }: { value: number; isYear?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const el = ref.current!;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const from = isYear ? value - 60 : 0;
      const state = { n: from };
      el.textContent = String(from);
      ScrollTrigger.create({
        trigger: el,
        start: "top 90%",
        once: true,
        onEnter: () =>
          gsap.to(state, {
            n: value,
            duration: isYear ? 2.2 : 1.6,
            ease: "power3.out",
            onUpdate: () => (el.textContent = String(Math.round(state.n))),
          }),
      });
      return () => (el.textContent = String(value));
    });
  });

  // Server HTML holds the real value, so it is correct without JS.
  return (
    <span ref={ref} className="tabular-nums">
      {value}
    </span>
  );
}
