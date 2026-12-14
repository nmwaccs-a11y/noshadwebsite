"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

/**
 * Landing hero film (copper strip coil). Muted, looping, inline.
 * - Plays only while on screen and the tab is visible.
 * - With reduced motion it shows the poster until the visitor presses play.
 * - A pause/play button is always available (WCAG 2.2.2).
 * - Phones get the small encode; everything else the 1080p one.
 */
export function HeroFilm() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  // null = automatic; true/false = the visitor chose.
  const [choice, setChoice] = useState<boolean | null>(null);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    const sync = () => {
      const want = choice ?? !reduced.matches;
      if (want && visible && !document.hidden) void el.play().catch(() => setPlaying(false));
      else el.pause();
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(el);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      io.disconnect();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [choice]);

  return (
    <div className="cover-photo cover-film">
      <video
        ref={video}
        muted
        loop
        playsInline
        preload="metadata"
        poster="/copper/drawn.webp"
        aria-hidden="true"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      >
        <source media="(max-width: 850px)" src="/copper/drawn-small.mp4" type="video/mp4" />
        <source src="/copper/drawn.mp4" type="video/mp4" />
      </video>
      <button
        type="button"
        className="film-toggle"
        aria-label={playing ? "Pause background film" : "Play background film"}
        onClick={() => setChoice(!playing)}
      >
        {playing ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
      </button>
    </div>
  );
}
