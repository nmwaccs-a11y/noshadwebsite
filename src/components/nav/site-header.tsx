"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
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

  // The Our Story dropdown, also tied to the route it was opened on.
  const [subOn, setSubOn] = useState<string | null>(null);
  const subOpen = subOn === pathname;

  // "page" on the page itself, "true" on its section (e.g. a product page).
  const currentFor = (href: string) =>
    pathname === href
      ? "page"
      : href !== "/" && pathname.startsWith(href + "/")
        ? "true"
        : undefined;
  const linkCls = "link-wire whitespace-nowrap py-2 hover:text-copper aria-[current]:text-copper";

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

          <ul className="hidden items-center gap-5 text-sm font-medium lg:flex xl:gap-7">
            {site.nav.map((link) =>
              link.href === "/about" ? (
                <li
                  key={link.href}
                  className="group/sub relative"
                  onMouseLeave={() => setSubOn(null)}
                  // Keyboard users: open when focus arrives, close when it leaves.
                  onFocus={(e) => {
                    if (e.target.matches(":focus-visible")) setSubOn(pathname);
                  }}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setSubOn(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape" && subOpen) {
                      e.currentTarget.querySelector("button")?.focus();
                      setSubOn(null);
                    }
                  }}
                >
                  <span className="flex items-center gap-1">
                    <TransitionLink
                      href={link.href}
                      aria-current={currentFor(link.href)}
                      className={linkCls}
                    >
                      {link.label}
                    </TransitionLink>
                    <button
                      type="button"
                      aria-expanded={subOpen}
                      aria-controls="nav-about"
                      aria-label={`More in ${link.label}`}
                      onClick={() => setSubOn(subOpen ? null : pathname)}
                      className="grid size-6 place-items-center rounded-full hover:text-copper"
                    >
                      <ChevronDown
                        aria-hidden
                        size={14}
                        className={`transition-transform duration-300 group-hover/sub:rotate-180 ${subOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                  </span>
                  {/* Opens on hover, when keyboard focus enters, or with the chevron button. */}
                  <div
                    id="nav-about"
                    className={`absolute top-full left-1/2 -translate-x-1/2 pt-2 transition-[opacity,translate] duration-300 ease-metal group-hover/sub:visible group-hover/sub:translate-y-0 group-hover/sub:opacity-100 ${
                      subOpen
                        ? "visible translate-y-0 opacity-100"
                        : "invisible -translate-y-1 opacity-0"
                    }`}
                  >
                    <ul className="min-w-52 rounded-2xl border border-line bg-ink p-2 shadow-[0_20px_40px_-20px_rgb(0_0_0_/_0.35)]">
                      {site.navSecondary.map((sub) => (
                        <li key={sub.href}>
                          <TransitionLink
                            href={sub.href}
                            aria-current={currentFor(sub.href)}
                            className="block rounded-xl px-4 py-2.5 whitespace-nowrap transition-colors hover:bg-ink-2 hover:text-copper aria-[current]:text-copper"
                          >
                            {sub.label}
                          </TransitionLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ) : (
                <li key={link.href}>
                  <TransitionLink
                    href={link.href}
                    aria-current={currentFor(link.href)}
                    className={linkCls}
                  >
                    {link.label}
                  </TransitionLink>
                </li>
              ),
            )}
          </ul>
          <div className="relative z-[2] flex items-center gap-3 md:gap-5">
            <span className="hidden md:inline-block lg:hidden 2xl:inline-block">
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
