"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/**
 * The continuous wire that threads between sections. Its stroke is "drawn"
 * as you scroll past, and a glowing bead rides the leading edge. Colours come
 * from the theme (--oxide, --copper), so it always matches the site's blue.
 */
export function WireLine({ flip = false, className = "" }: { flip?: boolean; className?: string }) {
  const root = useRef<SVGSVGElement>(null);
  const d = flip
    ? "M1440 10 C 1100 10 1040 150 720 150 S 260 290 0 290"
    : "M0 10 C 340 10 400 150 720 150 S 1180 290 1440 290";

  useGSAP(
    () => {
      const path = root.current!.querySelector<SVGPathElement>(".wire")!;
      const bead = root.current!.querySelector<SVGCircleElement>(".bead")!;
      const len = path.getTotalLength();
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        const state = { p: 0 };
        gsap.to(state, {
          p: 1,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top 85%", end: "bottom 40%", scrub: 0.6 },
          onUpdate: () => {
            path.style.strokeDashoffset = String(len * (1 - state.p));
            const pt = path.getPointAtLength(len * state.p);
            bead.setAttribute("cx", String(pt.x));
            bead.setAttribute("cy", String(pt.y));
            bead.style.opacity = state.p > 0.01 && state.p < 0.99 ? "1" : "0";
          },
        });
      });
    },
    { scope: root },
  );

  return (
    <svg
      ref={root}
      aria-hidden
      viewBox="0 0 1440 300"
      preserveAspectRatio="none"
      className={`pointer-events-none block h-[18vw] max-h-64 w-full ${className}`}
    >
      <defs>
        <linearGradient id="wire-grad" x1="0" x2="1">
          <stop offset="0" style={{ stopColor: "var(--oxide)" }} />
          <stop offset="1" style={{ stopColor: "var(--copper)" }} />
        </linearGradient>
        <filter id="bead-glow" x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <path
        className="wire"
        d={d}
        fill="none"
        stroke="url(#wire-grad)"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
      <circle
        className="bead"
        r="9"
        style={{ fill: "var(--copper)" }}
        filter="url(#bead-glow)"
        opacity="0"
      />
    </svg>
  );
}
