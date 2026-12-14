"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";

/**
 * Copper ring cursor (desktop, fine pointer, motion allowed). Elements opt in
 * to a label with data-cursor="View" | "Drag" | "Quote" | …; links and buttons
 * make the ring heat up and grow.
 */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [active, setActive] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!mq.matches) return;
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
      setActive(!!t.closest("a, button, [role=button], input, textarea, select, label"));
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
  }, []);

  const size = label ? 88 : active ? 52 : 28;
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[100] hidden [@media(pointer:fine)]:block"
    >
      <div ref={ring} className="absolute top-0 left-0 opacity-0">
        <div
          className="grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border transition-[width,height,background-color,border-color] duration-500 ease-metal"
          style={{
            width: size,
            height: size,
            borderColor: active || label ? "var(--copper-hot)" : "rgb(41 53 221 / 0.7)",
            backgroundColor: label
              ? "rgb(41 53 221 / 0.92)"
              : active
                ? "rgb(41 53 221 / 0.12)"
                : "transparent",
            boxShadow: active || label ? "0 0 30px rgb(41 53 221 / 0.35)" : "none",
          }}
        >
          <span
            className="font-mono text-[11px] tracking-[0.15em] text-ink uppercase transition-opacity duration-300"
            style={{ opacity: label ? 1 : 0 }}
          >
            {label}
          </span>
        </div>
      </div>
      <div ref={dot} className="absolute top-0 left-0 opacity-0">
        <div className="size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-copper-hot" />
      </div>
    </div>
  );
}
