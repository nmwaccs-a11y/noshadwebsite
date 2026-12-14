"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { TransitionLink } from "./transition-link";
import { site, phones, emails, primaryAddress } from "@/lib/content";
import { getLenis } from "@/lib/lenis";

const ease = [0.22, 1, 0.36, 1] as const;

/** Full-screen menu: a copper iris opens from the menu button. */
export function MenuOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const pathname = usePathname();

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
          className="fixed inset-0 z-[70] overflow-y-auto bg-ink-2"
        >
          {/* Molten glow rising from the floor of the menu */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-[radial-gradient(60%_80%_at_50%_100%,rgb(217_135_78_/_0.22),transparent_70%)]"
          />
          <div className="relative mx-auto grid min-h-full max-w-[1800px] gap-12 px-5 pt-28 pb-12 md:grid-cols-[1.4fr_1fr] md:px-10">
            <nav aria-label="Menu">
              <ul>
                {site.nav.map((item, i) => {
                  const current =
                    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                  return (
                    <li key={item.href} className="overflow-hidden border-b border-line">
                      <motion.div
                        initial={reduce ? false : { y: "110%" }}
                        animate={{ y: "0%" }}
                        exit={reduce ? undefined : { y: "110%" }}
                        transition={{ duration: 0.8, ease, delay: reduce ? 0 : 0.25 + i * 0.05 }}
                      >
                        <TransitionLink
                          href={item.href}
                          onClick={onClose}
                          aria-current={current ? "page" : undefined}
                          className="group flex items-baseline gap-5 py-3 md:py-4"
                        >
                          <span className="w-8 font-mono text-xs text-ash-dim">0{i + 1}</span>
                          <span
                            className={`font-display text-[clamp(2.4rem,6.5vw,5.5rem)] leading-[1] transition-[color,transform] duration-500 ease-metal group-hover:translate-x-4 group-hover:text-copper group-focus-visible:text-copper ${
                              current ? "text-copper italic" : ""
                            }`}
                          >
                            {item.label}
                          </span>
                        </TransitionLink>
                      </motion.div>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <motion.aside
              initial={reduce ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease, delay: reduce ? 0 : 0.55 }}
              className="flex flex-col justify-end gap-10 text-sm md:pb-4"
            >
              <div>
                <p className="mb-3 font-mono text-xs tracking-[0.2em] text-ash-dim uppercase">
                  About
                </p>
                <ul className="space-y-2">
                  {site.navSecondary.map((l) => (
                    <li key={l.href}>
                      <TransitionLink href={l.href} onClick={onClose} className="link-wire text-lg">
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
            </motion.aside>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
