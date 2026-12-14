"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const HIDDEN: Keyframe = { opacity: 0, transform: "translateY(28px)" };
const SHOWN: Keyframe = { opacity: 1, transform: "none" };

// Holds elements hidden until they scroll into view.
const holds = new WeakMap<Element, Animation>();
const done = new WeakSet<Element>();
// The page the visitor landed on, until they navigate away from it.
let landing: string | null = null;
let navigated = false;

/**
 * Fallback scroll reveal for anything marked `data-reveal` (cards, list rows,
 * contact details), for browsers without CSS scroll-driven animations. Where
 * those exist, globals.css ("Scroll-linked text") scrubs the same elements
 * with the scroll instead, and this does nothing.
 * Mounted once in the root layout. Elements rise and fade in once, when they
 * enter the viewport; `style={{"--ri": n}}` staggers siblings.
 *
 * It only uses the Web Animations API and never writes attributes, so it can
 * run before React has hydrated the page without causing mismatches.
 * - Without JS, or with reduced motion, nothing is ever hidden.
 * - On first load, elements already on screen are left alone (no flash).
 * - A MutationObserver picks up elements added later (route changes, filters).
 */
export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (CSS.supports("animation-timeline: view()")) return;
    landing ??= pathname;
    if (pathname !== landing) navigated = true;
    // On the landing page, leave what is already on screen alone.
    const initial = !navigated;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          io.unobserve(e.target);
          const el = e.target as HTMLElement;
          holds.get(el)?.cancel();
          holds.delete(el);
          done.add(el);
          const i = Number(getComputedStyle(el).getPropertyValue("--ri")) || 0;
          el.animate([HIDDEN, SHOWN], {
            duration: 1000,
            delay: i * 90,
            easing: EASE,
            fill: "backwards",
          });
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );

    const watch = (el: HTMLElement, skipVisible: boolean) => {
      if (done.has(el)) return;
      if (holds.has(el)) return io.observe(el);
      if (skipVisible) {
        const r = el.getBoundingClientRect();
        if (r.top < innerHeight && r.bottom > 0) return;
      }
      holds.set(el, el.animate([HIDDEN, HIDDEN], { duration: Infinity, fill: "both" }));
      io.observe(el);
    };
    const scan = (scope: ParentNode, skipVisible: boolean) =>
      scope.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => watch(el, skipVisible));

    scan(document, initial);

    const mo = new MutationObserver((records) => {
      for (const rec of records)
        rec.addedNodes.forEach((n) => {
          if (!(n instanceof HTMLElement)) return;
          if (n.matches("[data-reveal]")) watch(n, false);
          scan(n, false);
        });
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}
