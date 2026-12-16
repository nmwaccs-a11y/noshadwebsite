"use client";

import { useRef } from "react";
import { ArrowUp } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { TransitionLink } from "@/components/nav/transition-link";
import { ButtonLink } from "@/components/ui/button";
import { useWebsiteContent } from "@/components/providers/website-content";

/**
 * The final scene: the wire returns to the furnace. A huge wordmark rises
 * out of a molten glow as you reach the end of every page.
 */
export function SiteFooter() {
  const { site, company, phones, emails, primaryAddress } = useWebsiteContent();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top 85%",
            end: "bottom bottom",
            scrub: 0.8,
          },
        });
        tl.from(".ft-word", { yPercent: 55, ease: "none" }, 0)
          .from(".ft-glow", { opacity: 0, scaleY: 0.3, ease: "none" }, 0)
          .from(".ft-wire", { scaleX: 0, ease: "none" }, 0);
      });
    },
    { scope: root },
  );

  const year = 2026;
  return (
    <footer
      ref={root}
      className="site-end relative overflow-hidden border-t border-line bg-ink pt-24"
    >
      <div
        aria-hidden
        className="ft-wire mx-5 h-px origin-left bg-gradient-to-r from-oxide via-copper to-copper-hot md:mx-10"
      />

      <div className="relative z-[1] mx-auto grid max-w-[1800px] gap-14 px-5 pt-16 md:grid-cols-[1.3fr_1fr_1fr] md:px-10">
        <div>
          <TransitionLink
            href="/manufacturing"
            className="mb-5 inline-block link-wire font-mono text-xs tracking-widest text-copper uppercase"
          >
            {site.home.heroEyebrow}
          </TransitionLink>
          <h2 className="mb-8 max-w-[12ch] font-display text-5xl leading-[0.95] md:text-7xl">
            {site.footer.title}
          </h2>
          <ButtonLink href="/contact" cursor="Quote">
            {site.footer.cta}
          </ButtonLink>
        </div>

        <nav aria-label="Footer">
          <p className="mb-4 font-mono text-xs tracking-[0.2em] text-ash-dim uppercase">Explore</p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5">
            {[...site.nav, ...site.navSecondary].map((l) => (
              <li key={l.href}>
                <TransitionLink href={l.href} className="link-wire">
                  {l.label}
                </TransitionLink>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="mb-4 font-mono text-xs tracking-[0.2em] text-ash-dim uppercase">
            Visit & call
          </p>
          <address className="space-y-2.5 not-italic">
            <p>
              {company.legalEntity}
              <br />
              {primaryAddress}, Pakistan
            </p>
            {phones.map((p) => (
              <p key={p.value}>
                <a href={`tel:${p.value}`} className="link-wire">
                  {p.display}
                </a>
              </p>
            ))}
            {emails.map((e) => (
              <p key={e}>
                <a href={`mailto:${e}`} className="link-wire">
                  {e}
                </a>
              </p>
            ))}
            <p>
              <a
                href={company.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="link-wire"
              >
                Facebook
              </a>
            </p>
          </address>
        </div>
      </div>

      <div className="relative mt-20 h-[34vw] max-h-[460px] min-h-40">
        <div
          aria-hidden
          className="ft-glow absolute inset-x-0 bottom-0 h-full origin-bottom bg-[radial-gradient(55%_75%_at_50%_100%,rgb(255_160_90_/_0.55),rgb(217_135_78_/_0.18)_45%,transparent_75%)]"
        />
        <p
          aria-hidden
          className="ft-word absolute inset-x-0 bottom-[-0.18em] text-copper-sheen text-center font-display text-[25vw] leading-none tracking-tight select-none"
        >
          Noshad
        </p>
      </div>

      <div className="relative z-[1] mx-auto flex max-w-[1800px] flex-wrap items-center justify-between gap-4 border-t border-line px-5 py-6 text-xs text-ash-dim md:px-10">
        <p>
          © {year} {company.groupName}. All rights reserved.
        </p>
        <button
          type="button"
          onClick={() => {
            const lenis = getLenis();
            if (lenis) lenis.scrollTo(0, { duration: 1.6 });
            else window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="inline-flex items-center gap-2 hover:text-ash"
        >
          Back to top <ArrowUp size={14} aria-hidden />
        </button>
      </div>
    </footer>
  );
}
