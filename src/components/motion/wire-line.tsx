"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/**
 * The continuous copper wire that threads between sections. Its stroke is
 * "drawn" as you scroll past, and a hot bead rides the leading edge.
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
          <stop offset="0" stopColor="#7a3b1e" />
          <stop offset="0.5" stopColor="#d9874e" />
          <stop offset="1" stopColor="#ffc9a0" />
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
      <circle className="bead" r="9" fill="#ffc9a0" filter="url(#bead-glow)" opacity="0" />
    </svg>
  );
}
