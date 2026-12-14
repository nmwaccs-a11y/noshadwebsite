"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { TransitionLink } from "./transition-link";
import { MenuOverlay } from "./menu-overlay";
import { Magnetic } from "@/components/motion/magnetic";
import { Wordmark } from "@/components/ui/wordmark";
import { site } from "@/lib/content";

export function SiteHeader() {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const pathname = usePathname();
  // The menu remembers which route it was opened on, so it is closed
  // automatically whenever the route changes (no effect needed).
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (v: boolean | ((o: boolean) => boolean)) =>
    setOpenOn((typeof v === "function" ? v(open) : v) ? pathname : null);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 160 && !open);
    setSolid(y > 40);
  });

  return (
    <>
      <motion.header
        style={{ viewTransitionName: "site-header" }}
        animate={{ y: hidden && !open ? "-110%" : "0%" }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className={`masthead fixed inset-x-0 top-0 z-[80] transition-[background-color,backdrop-filter,border-color] duration-500 ${
          solid && !open
            ? "border-b border-line bg-ink/70 backdrop-blur-md"
            : "border-b border-transparent"
        }`}
      >
        <nav
          aria-label="Primary"
          className="mx-auto flex h-[var(--header-h)] max-w-[1800px] items-center justify-between px-5 md:px-10"
        >
          <TransitionLink href="/" aria-label="Noshad Group — home" className="relative z-[2]">
            <Wordmark />
          </TransitionLink>

          <div className="hidden gap-8 text-sm font-medium lg:flex">
            {site.nav.slice(1, 5).map((link) => (
              <TransitionLink
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className="link-wire hover:text-copper aria-[current=page]:text-copper"
              >
                {link.label}
              </TransitionLink>
            ))}
          </div>
          <div className="relative z-[2] flex items-center gap-3 md:gap-5">
            <span className="hidden md:inline-block">
              <Magnetic>
                <TransitionLink
                  href="/contact"
                  data-cursor="Quote"
                  className="inline-flex h-11 items-center rounded-full border border-copper/60 px-5 text-sm transition-colors duration-300 hover:bg-copper hover:text-ink"
                >
                  {site.home.heroCtaSecondary}
                </TransitionLink>
              </Magnetic>
            </span>
            <Magnetic>
              <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-controls="site-menu"
                className="group flex h-11 items-center gap-3 rounded-full bg-ash px-5 text-sm font-medium text-ink"
              >
                <span className="relative block h-3 w-5" aria-hidden>
                  <span
                    className={`absolute left-0 h-px w-full bg-ink transition-transform duration-500 ease-metal ${open ? "top-1.5 rotate-45" : "top-0.5"}`}
                  />
                  <span
                    className={`absolute left-0 h-px w-full bg-ink transition-transform duration-500 ease-metal ${open ? "top-1.5 -rotate-45" : "top-2.5"}`}
                  />
                </span>
                {open ? "Close" : "Menu"}
              </button>
            </Magnetic>
          </div>
        </nav>
      </motion.header>
      <MenuOverlay open={open} onClose={() => setOpen(false)} />
    </>
  );
}
