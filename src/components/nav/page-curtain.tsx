"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "@/lib/gsap";

/**
 * Page-change curtain: a white panel sweeps up over the page with a blue "76" (the
 * founding year, 1976) set large in Bodoni italic, the next page loads
 * underneath, then the panel lifts away.
 *
 * It catches clicks on internal links before Next's <Link> does: preventing
 * the default stops <Link> navigating, so the curtain can close first and
 * then push the route. External links, downloads, new tabs, modified clicks,
 * same-page anchors and /admin are left alone. With reduced motion it does
 * nothing and pages change instantly as before.
 */
export function PageCurtain() {
  const router = useRouter();
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  // "idle" → "covering" → "covered" (waiting for the new route) → "revealing"
  const phase = useRef<"idle" | "covering" | "covered" | "revealing">("idle");
  const from = useRef(pathname);
  const safety = useRef<number>(0);
  // Set when the new route renders before the "76" animation has finished.
  const arrived = useRef(false);

  const reveal = () => {
    if (phase.current !== "covered") return;
    phase.current = "revealing";
    window.clearTimeout(safety.current);
    const el = root.current!;
    gsap
      .timeline({
        onComplete: () => {
          phase.current = "idle";
          el.hidden = true;
        },
      })
      .to(".pc-digit", { yPercent: -112, duration: 0.3, stagger: 0.04, ease: "power3.in" }, 0.05)
      .to(
        ".pc-rule",
        { scaleX: 0, transformOrigin: "100% 50%", duration: 0.28, ease: "power3.in" },
        0.05,
      )
      .to(
        ".pc-panel",
        { clipPath: "inset(0% 0% 100% 0%)", duration: 0.45, ease: "expo.inOut" },
        0.22,
      )
      .to(
        ".pc-under",
        { clipPath: "inset(0% 0% 100% 0%)", duration: 0.45, ease: "expo.inOut" },
        0.27,
      );
  };

  // The new route has rendered: lift the curtain (after a beat for paint).
  useEffect(() => {
    if (pathname === from.current) return;
    from.current = pathname;
    if (phase.current === "covered") requestAnimationFrame(() => requestAnimationFrame(reveal));
    else if (phase.current === "covering") arrived.current = true;
  }, [pathname]);

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const el = root.current!;

    function cover(href: string) {
      phase.current = "covering";
      arrived.current = false;
      el.hidden = false;
      gsap
        .timeline({
          onComplete: () => {
            phase.current = "covered";
            if (arrived.current) reveal();
            // If the route never changes (same page after a redirect, an
            // error), don't leave the curtain down.
            else safety.current = window.setTimeout(() => reveal(), 5000);
          },
        })
        .set(".pc-panel, .pc-under", { clipPath: "inset(100% 0% 0% 0%)" })
        .set(".pc-digit", { yPercent: 112 })
        .set(".pc-rule", { scaleX: 0, transformOrigin: "0% 50%" })
        .to(".pc-under", { clipPath: "inset(0% 0% 0% 0%)", duration: 0.4, ease: "expo.inOut" }, 0)
        // Request the next page as soon as the screen is covered, so it loads
        // while "76" plays.
        .call(() => router.push(href), [], 0.42)
        .to(
          ".pc-panel",
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.4, ease: "expo.inOut" },
          0.04,
        )
        .to(".pc-digit", { yPercent: 0, duration: 0.45, stagger: 0.05, ease: "expo.out" }, 0.2)
        .to(".pc-rule", { scaleX: 1, duration: 0.4, ease: "expo.out" }, 0.28)
        // Let "76" be read for a moment before the next page is requested.
        .to({}, { duration: 0.05 });
    }

    function onClick(e: MouseEvent) {
      if (reduced.matches || e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || !a.href) return;
      if ((a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname) return; // same page / anchor
      if (/^\/(admin|uploads|downloads|api)(\/|$)/.test(url.pathname)) return;
      if (/\.[a-z0-9]{2,5}$/i.test(url.pathname)) return; // files
      e.preventDefault();
      if (phase.current !== "idle") return; // already changing page
      cover(url.pathname + url.search + url.hash);
    }

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.clearTimeout(safety.current);
    };
  }, [router]);

  return (
    <div ref={root} className="page-curtain" hidden aria-hidden>
      <div className="pc-under" />
      <div className="pc-panel">
        <div className="pc-mark">
          <span className="pc-mask">
            <span className="pc-digit">7</span>
          </span>
          <span className="pc-mask">
            <span className="pc-digit">6</span>
          </span>
        </div>
        <span className="pc-rule" />
      </div>
    </div>
  );
}
