"use client";
import { useRef } from "react";
import { ArrowUpRight, ArrowDown, MoveHorizontal } from "lucide-react";
import { useHeroFilm } from "./hero-film";
import { ButtonLink } from "@/components/ui/button";
import { TransitionLink } from "@/components/nav/transition-link";
import { gsap, useGSAP } from "@/lib/gsap";
import { useWebsiteContent } from "@/components/providers/website-content";

// Move only the glyphs, leaving each word's pointer target and scroll transform stable.
function TitleWord({ text, className }: { text: string; className: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useGSAP(
    () => {
      const word = ref.current!;
      const mm = gsap.matchMedia();
      mm.add(
        "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          const letters = Array.from(word.children) as HTMLElement[];
          const lift = letters.map((letter) =>
            gsap.quickTo(letter, "yPercent", { duration: 0.46, ease: "power3.out" }),
          );
          const follow = (event: PointerEvent) => {
            const rect = word.getBoundingClientRect();
            const x = ((event.clientX - rect.left) * word.offsetWidth) / rect.width;
            const radius = word.offsetHeight * 0.55;
            letters.forEach((letter, i) => {
              const distance = (x - letter.offsetLeft - letter.offsetWidth / 2) / radius;
              lift[i](-9 * Math.exp(-distance * distance));
            });
          };
          const settle = () => lift.forEach((to) => to(0));
          word.addEventListener("pointermove", follow);
          word.addEventListener("pointerleave", settle);
          word.addEventListener("pointercancel", settle);
          return () => {
            word.removeEventListener("pointermove", follow);
            word.removeEventListener("pointerleave", settle);
            word.removeEventListener("pointercancel", settle);
          };
        },
      );
    },
    { scope: ref },
  );
  return (
    <span className="hx-mask" aria-hidden>
      <span className={className} ref={ref}>
        {Array.from(text, (letter, i) => (
          <span key={i}>{letter}</span>
        ))}
      </span>
    </span>
  );
}

export function HomeHero() {
  const { getProduct, site } = useWebsiteContent();
  const wire = getProduct("enameled-copper-wire")!;
  const root = useRef<HTMLElement>(null);
  const { film, control } = useHeroFilm();
  const h = site.home;
  const [first, ...rest] = h.heroTitle.split(" ");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        "((max-width: 900px) or (max-height: 540px)) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap.to(".hx-title", {
            yPercent: -12,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "center top",
              scrub: true,
            },
          });
        },
      );
      mm.add(
        "(min-width: 901px) and (min-height: 541px) and (prefers-reduced-motion: no-preference)",
        () => {
          const scrub = {
            trigger: root.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          };
          gsap.to(".hx-word-a", { xPercent: -8, ease: "none", scrollTrigger: scrub });
          gsap.to(".hx-word-b", { xPercent: 7, ease: "none", scrollTrigger: scrub });
          gsap.to(".hx-copy", { y: -90, autoAlpha: 0.1, ease: "none", scrollTrigger: scrub });
          gsap.to(".hx-media", { scale: 1.025, ease: "none", scrollTrigger: scrub });
          gsap.to(".hx-stage", { yPercent: -6, ease: "none", scrollTrigger: scrub });
        },
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} className="hx" aria-labelledby="hx-title">
      <div className="hx-top">
        <p className="hx-tag">{h.heroEyebrow}</p>
        <p className="hx-meta">
          <span>{h.heroPlace}</span>
          <span>{h.heroDate}</span>
        </p>
      </div>

      <div className="hx-body">
        <h1 id="hx-title" className="hx-title" aria-label={h.heroTitle}>
          <TitleWord text={first} className="hx-word-a" />{" "}
          <TitleWord text={rest.join(" ")} className="hx-word-b" />
        </h1>
        <div className="hx-stage">
          <div className="hx-media">
            {film}
            <span id="spin-hint" className="hx-hint">
              <MoveHorizontal size={18} aria-hidden />
              Drag to rotate<span className="sr-only"> or use the arrow keys</span>
            </span>
          </div>
        </div>
        {control}
        <div className="hx-copy">
          <p className="hx-intro">{h.heroLead}</p>
          <div className="hx-actions">
            <ButtonLink href="/products" cursor="View">
              {h.heroCtaPrimary}
            </ButtonLink>
            <ButtonLink href="/contact" variant="ghost" cursor="Quote">
              {h.heroCtaSecondary}
            </ButtonLink>
          </div>
        </div>
      </div>
      <div className="hx-bottom">
        <a className="hx-scroll link-wire" href="#our-story">
          <ArrowDown size={16} aria-hidden />
          {h.storyEyebrow}
        </a>
        <TransitionLink href={"/products/" + wire.slug} className="hx-item link-wire">
          {wire.name} <ArrowUpRight size={17} aria-hidden />
        </TransitionLink>
      </div>
    </section>
  );
}
