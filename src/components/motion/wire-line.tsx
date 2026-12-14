"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

export function WireLine({ flip = false }: { flip?: boolean }) {
  const root = useRef<SVGSVGElement>(null);
  const wire = useRef<SVGPathElement>(null);
  const tip = useRef<SVGGElement>(null);

  useGSAP(
    () => {
      const svg = root.current!;
      const path = wire.current!;
      const bead = tip.current!;
      const state = { progress: 1 };
      let length = 0;

      function draw() {
        const distance = length * state.progress;
        path.style.strokeDashoffset = String(length - distance);
        const { x, y } = path.getPointAtLength(distance);
        bead.setAttribute("transform", `translate(${x} ${y})`);
        bead.style.opacity = String(Math.min(1, distance / 24, (length - distance) / 24));
      }

      // Measure in CSS pixels so both the dash and the round tip travel the same distance.
      function measure() {
        const w = svg.clientWidth;
        const h = svg.clientHeight;
        if (!w || !h) return;
        path.setAttribute(
          "d",
          `M0 10 C${w * 0.235} 10 ${w * 0.28} ${h / 2} ${w / 2} ${h / 2}
        S${w * 0.82} ${h - 10} ${w} ${h - 10}`,
        );
        length = path.getTotalLength();
        path.style.strokeDasharray = String(length);
        draw();
      }

      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(svg);
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        state.progress = 0;
        draw();
        gsap.to(state, {
          progress: 1,
          ease: "none",
          scrollTrigger: { trigger: svg, start: "top 90%", end: "bottom 40%", scrub: 0.6 },
          onUpdate: draw,
        });
        return () => {
          state.progress = 1;
          draw();
        };
      });
      return () => observer.disconnect();
    },
    { scope: root },
  );

  return (
    <svg
      ref={root}
      className={flip ? "wire-divider wire-reverse" : "wire-divider"}
      aria-hidden="true"
    >
      <path ref={wire} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <g ref={tip} fill="currentColor" opacity="0">
        <circle r="9" opacity=".5" style={{ filter: "blur(4px)" }} />
        <circle r="4" />
        <circle r="1.5" fill="var(--ink)" />
      </g>
    </svg>
  );
}
