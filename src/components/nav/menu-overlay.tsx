"use client";

import { useEffect, useRef, useState, type FocusEvent, type PointerEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { ProductPhoto } from "@/components/products/product-photo";
import { pageKeyFor } from "@/lib/media";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { TransitionLink } from "./transition-link";
import { useWebsiteContent } from "@/components/providers/website-content";
import { getLenis } from "@/lib/lenis";

const ease = [0.22, 1, 0.36, 1] as const;

/** Full-screen navigation with motion-safe entry and a keyboard focus trap. */
export function MenuOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  // Lock scroll, focus the first link, close on Escape, keep Tab inside.
  useEffect(() => {
    if (!open) return;
    const lenis = getLenis();
    lenis?.stop();
    document.body.style.overflow = "hidden";
    const opener = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => panel.current?.querySelector<HTMLElement>("a")?.focus(), 300);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !panel.current) return;
      const f = panel.current.querySelectorAll<HTMLElement>("a, button");
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      lenis?.start();
      document.body.style.overflow = "";
      opener?.focus?.();
    };
  }, [open, onClose]);

  const iris = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { clipPath: "circle(0% at calc(100% - 70px) 36px)" },
        animate: { clipPath: "circle(150% at calc(100% - 70px) 36px)" },
        exit: { clipPath: "circle(0% at calc(100% - 70px) 36px)" },
      };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panel}
          id="site-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          {...iris}
          transition={{ duration: reduce ? 0.2 : 0.9, ease }}
          data-lenis-prevent
          className="fixed inset-0 z-[70] overflow-y-auto overscroll-contain bg-ink"
        >
          <MenuContent onClose={onClose} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const photos: Record<string, string> = {
  "/": "motor",
  "/about": "ribbon",
  "/products": "stock",
  "/manufacturing": "detail",
  "/services": "rods",
  "/careers": "copper-wire",
  "/contact": "enameled-copper-wire",
  "/about/ceo-message": "lab",
  "/about/team": "copper-bus-bar",
};

function MenuContent({ onClose }: { onClose: () => void }) {
  const { site, phones, emails, primaryAddress } = useWebsiteContent();
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [preview, setPreview] = useState(pathname);

  function previewEvents(href: string) {
    return {
      onPointerEnter: (event: PointerEvent<HTMLAnchorElement>) => {
        if (event.pointerType !== "touch") setPreview(href);
      },
      onFocus: (event: FocusEvent<HTMLAnchorElement>) => {
        if (event.currentTarget.matches(":focus-visible")) setPreview(href);
      },
    };
  }

  return (
    <div className="menu-layout mx-auto grid min-h-full max-w-[1800px] gap-10 px-5 md:px-10">
      <nav aria-label="Menu">
        <ul className="border-t border-line">
          {site.nav.map((item, i) => {
            const current = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <li key={item.href} className="overflow-hidden border-b border-line">
                <motion.div
                  initial={reduce ? false : { y: "100%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.55, ease, delay: reduce ? 0 : 0.08 + i * 0.035 }}
                >
                  <TransitionLink
                    href={item.href}
                    onClick={onClose}
                    aria-current={current ? "page" : undefined}
                    className="menu-choice"
                    {...previewEvents(item.href)}
                  >
                    <span aria-hidden className="menu-number font-mono text-xs">
                      0{i + 1}
                    </span>
                    <span className="menu-title font-display">{item.label}</span>
                    <ArrowUpRight className="menu-arrow" aria-hidden strokeWidth={1.5} />
                  </TransitionLink>
                </motion.div>
              </li>
            );
          })}
        </ul>
      </nav>
      <motion.aside
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease, delay: reduce ? 0 : 0.18 }}
        className="flex min-w-0 flex-col justify-between gap-8 text-sm"
      >
        <div className="menu-photo" aria-hidden>
          <AnimatePresence initial={false}>
            <motion.div
              key={preview}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: reduce ? 1 : 1.045 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.5, ease }}
            >
              <ProductPhoto
                slug={photos[preview] ?? "stock"}
                placement={
                  preview === "/"
                    ? "home.story"
                    : pageKeyFor(preview) && "pages." + pageKeyFor(preview)
                }
                alt=""
                sizes="(min-width: 1600px) 560px, 35vw"
              />
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="menu-info">
          <div>
            <p className="mb-3 font-mono text-xs tracking-[0.2em] text-ash-dim uppercase">About</p>
            <ul className="space-y-2">
              {site.navSecondary.map((l) => (
                <li key={l.href}>
                  <TransitionLink
                    href={l.href}
                    onClick={onClose}
                    className="link-wire text-lg"
                    {...previewEvents(l.href)}
                  >
                    {l.label}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-3 font-mono text-xs tracking-[0.2em] text-ash-dim uppercase">
              Reach us
            </p>
            <address className="space-y-2 not-italic">
              <p>{primaryAddress}, Pakistan</p>
              {phones.map((p) => (
                <p key={p.value}>
                  <a href={`tel:${p.value}`} className="link-wire">
                    {p.display}
                  </a>
                </p>
              ))}
              <p>
                <a href={`mailto:${emails[0]}`} className="link-wire">
                  {emails[0]}
                </a>
              </p>
            </address>
          </div>
        </div>
      </motion.aside>
    </div>
  );
}
