"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";

/**
 * Adaptive ring cursor (desktop, fine pointer, motion allowed). Elements opt in
 * to a label with data-cursor="View" | "Drag" | "Quote" | …; links and buttons
 * enlarge the ring.
 */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [active, setActive] = useState(false);

  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      document.documentElement.classList.add("has-cursor");

      const rx = gsap.quickTo(ring.current, "x", { duration: 0.45, ease: "power3.out" });
      const ry = gsap.quickTo(ring.current, "y", { duration: 0.45, ease: "power3.out" });
      const dx = gsap.quickTo(dot.current, "x", { duration: 0.08 });
      const dy = gsap.quickTo(dot.current, "y", { duration: 0.08 });

      const move = (e: PointerEvent) => {
        if (ring.current && !ring.current.style.opacity) show();
        rx(e.clientX);
        ry(e.clientY);
        dx(e.clientX);
        dy(e.clientY);
      };
      const over = (e: PointerEvent) => {
        const t = e.target as HTMLElement;
        const labelled = t.closest<HTMLElement>("[data-cursor]");
        setLabel(labelled?.dataset.cursor ?? "");
        setActive(
          !!t.closest(
            "a:not([data-cursor-compact]), button, [role=button], input, textarea, select, label",
          ),
        );
      };
      const hide = () => gsap.to([ring.current, dot.current], { opacity: 0, duration: 0.2 });
      const show = () => gsap.to([ring.current, dot.current], { opacity: 1, duration: 0.2 });

      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("pointerover", over, { passive: true });
      document.addEventListener("pointerleave", hide);
      document.addEventListener("pointerenter", show);
      return () => {
        document.documentElement.classList.remove("has-cursor");
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerover", over);
        document.removeEventListener("pointerleave", hide);
        document.removeEventListener("pointerenter", show);
      };
    });
    return () => media.revert();
  }, []);

  const size = label ? 88 : active ? 52 : 28;
  return (
    <div aria-hidden className="site-pointer pointer-events-none fixed inset-0 z-[100] hidden">
      <div ref={ring} className="absolute top-0 left-0 opacity-0">
        <div
          className="pointer-ring grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
          data-active={active}
          data-labelled={!!label}
          style={{ width: size, height: size }}
        >
          <span
            className="font-mono text-[11px] tracking-[0.15em] uppercase transition-opacity duration-300"
            style={{ opacity: label ? 1 : 0 }}
          >
            {label}
          </span>
        </div>
      </div>
      <div ref={dot} className="absolute top-0 left-0 opacity-0">
        <div
          className="pointer-dot size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ opacity: label ? 0 : 1 }}
        />
      </div>
    </div>
  );
}
