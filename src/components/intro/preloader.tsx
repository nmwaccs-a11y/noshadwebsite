"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useWebsiteContent } from "@/components/providers/website-content";

/**
 * First-visit intro: a molten bead draws a wire across the screen and
 * "Since 1976" is struck in copper, then the curtain lifts. Under 2 seconds,
 * skippable with any click or key, shown once per session, and only when the
 * inline script in <head> set html[data-intro] (so it never flashes for
 * returning visitors and never shows for reduced motion). The page is fully
 * rendered underneath, so the intro never delays content.
 */
export function Preloader() {
  const { site } = useWebsiteContent();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (!("intro" in html.dataset)) return;
    const el = root.current!;
    const done = () => {
      delete html.dataset.intro;
      try {
        sessionStorage.setItem("noshad-intro", "1");
      } catch {}
    };

    // fromTo everywhere: explicit start states survive effects running twice.
    const tl = gsap.timeline({ onComplete: done });
    tl.fromTo(".pl-wire", { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "power2.inOut" })
      .fromTo(".pl-bead", { left: "0%" }, { left: "100%", duration: 0.9, ease: "power2.inOut" }, 0)
      .fromTo(
        ".pl-char",
        { yPercent: 110 },
        { yPercent: 0, stagger: 0.035, duration: 0.6, ease: "expo.out" },
        0.25,
      )
      .fromTo(
        el,
        { clipPath: "inset(0 0 0% 0)" },
        { clipPath: "inset(0 0 100% 0)", duration: 0.7, ease: "expo.inOut" },
        "+=0.15",
      );

    const skip = () => tl.progress(1);
    window.addEventListener("keydown", skip, { once: true });
    el.addEventListener("pointerdown", skip, { once: true });
    return () => {
      tl.kill();
      window.removeEventListener("keydown", skip);
    };
  }, []);

  const text = site.intro.line;
  return (
    <div
      ref={root}
      aria-hidden
      className="preloader fixed inset-0 z-[95] hidden flex-col items-center justify-center bg-ink"
      style={{ clipPath: "inset(0 0 0 0)" }}
    >
      <p className="mb-8 overflow-hidden font-display text-6xl md:text-8xl">
        {text.split("").map((c, i) => (
          <span key={i} className="pl-char inline-block text-copper-sheen">
            {c === " " ? " " : c}
          </span>
        ))}
      </p>
      <div className="relative h-px w-[min(70vw,640px)]">
        <div className="pl-wire h-px w-full origin-left bg-gradient-to-r from-oxide via-copper to-copper-hot" />
        <div className="pl-bead absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-copper-hot shadow-[0_0_24px_8px_rgb(255_201_160_/_0.6)]" />
      </div>
      <p className="absolute bottom-8 font-mono text-xs tracking-[0.2em] text-ash-dim uppercase">
        {site.intro.skip} · any key
      </p>
    </div>
  );
}
