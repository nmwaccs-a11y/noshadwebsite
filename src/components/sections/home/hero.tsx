"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, Box, Film } from "lucide-react";
import { CopperCoil } from "@/components/three/lazy";
import { ButtonLink } from "@/components/ui/button";
import { site } from "@/lib/content";
import { gsap, useGSAP } from "@/lib/gsap";

export function HomeHero() {
  const h = site.home;
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [interactive, setInteractive] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [manual, setManual] = useState<boolean | null>(null);
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const sync = () => {
      if (!interactive && visible && !document.hidden && (manual ?? !reduced.matches)) {
        void el.play().catch(() => setPlaying(false));
      } else el.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(el);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [manual, interactive]);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.to(".film-screen", {
          yPercent: 2,
          scale: 1.045,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 },
        });
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} className="cover">
      <div className="cover-copy">
        <p className="cover-label">{h.heroEyebrow}</p>
        <h1>
          {h.heroTitle.split(" ").map((word) => (
            <span key={word}>{word} </span>
          ))}
        </h1>
        <p className="signature">{h.heroDate}</p>
        <p className="cover-lead">{h.heroLead}</p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/products" cursor="View">
            {h.heroCtaPrimary}
          </ButtonLink>
          <ButtonLink href="/contact" variant="ghost" cursor="Quote">
            {h.heroCtaSecondary}
          </ButtonLink>
        </div>
      </div>
      <div className="cover-film">
        <video
          ref={video}
          muted
          playsInline
          loop
          preload="none"
          aria-hidden="true"
          poster="/copper/drawn.webp"
          style={{ visibility: interactive ? "hidden" : "visible" }}
          className="film-screen"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        >
          <source media="(max-width: 850px)" src="/copper/drawn-small.mp4" type="video/mp4" />
          <source
            media="(min-width: 2400px), (min-width: 1440px) and (min-resolution: 2dppx)"
            src="/copper/drawn-4k.mp4"
            type="video/mp4"
          />
          <source src="/copper/drawn.mp4" type="video/mp4" />
        </video>
        {interactive && <CopperCoil />}
        <div className="film-switch">
          <button
            type="button"
            title={interactive ? "Watch film" : "Interactive coil"}
            onClick={() => {
              if (interactive) setManual(true);
              setInteractive(!interactive);
            }}
          >
            {interactive ? (
              <>
                <Film size={17} />
                <span className="max-[480px]:sr-only">Watch film</span>
              </>
            ) : (
              <>
                <Box size={17} />
                <span className="max-[480px]:sr-only">Interactive coil</span>
              </>
            )}
          </button>
          {!interactive && (
            <button
              type="button"
              aria-label={playing ? "Pause film" : "Play film"}
              onClick={() => setManual(!playing)}
            >
              {playing ? <Pause size={16} /> : <Play size={16} />}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
