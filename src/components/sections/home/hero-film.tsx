"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

// The 8-second loop contains one full turn at 30 frames per second.
const frameCount = 240;
const wrap = (t: number) => t - Math.floor(t);

export function useHeroFilm() {
  const video = useRef<HTMLVideoElement>(null);
  const dial = useRef<HTMLDivElement>(null);
  const controlRef = useRef<HTMLButtonElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const el = video.current!;
    const surface = dial.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    let choice: boolean | null = null;
    let drag: { id: number; x: number; start: number; width: number } | null = null;
    let touchStart: { id: number; x: number; y: number } | null = null;
    let pending: number | null = null;

    function sync() {
      if (!visible || document.hidden || drag || pending !== null || !(choice ?? !reduced.matches))
        el.pause();
      else void el.play().catch(() => setPlaying(false));
    }
    function angle() {
      if (el.duration)
        surface.setAttribute(
          "aria-valuenow",
          String(Math.round((360 * el.currentTime) / el.duration) % 360),
        );
    }
    // Avoid queuing stale frames while the decoder is catching up.
    function seek() {
      if (el.seeking || !el.duration) return;
      if (pending !== null) {
        const target = (Math.floor(wrap(pending) * frameCount) * el.duration) / frameCount;
        pending = null;
        if (Math.abs(target - el.currentTime) > 0.001) {
          el.currentTime = target;
          return;
        }
      }
      angle();
      sync();
    }
    function down(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0 || !el.duration || drag) return;
      if (e.pointerType === "touch") {
        touchStart = { id: e.pointerId, x: e.clientX, y: e.clientY };
        return;
      }
      begin(e, e.clientX);
    }
    function begin(e: PointerEvent, x: number) {
      surface.setPointerCapture(e.pointerId);
      drag = {
        id: e.pointerId,
        x,
        start: el.currentTime / el.duration,
        width: surface.clientWidth,
      };
      surface.dataset.turning = "";
      el.pause();
    }
    function move(e: PointerEvent) {
      // Let native vertical scrolling win before pausing the film.
      if (touchStart?.id === e.pointerId) {
        const dx = Math.abs(e.clientX - touchStart.x);
        const dy = Math.abs(e.clientY - touchStart.y);
        if (Math.max(dx, dy) < 6) return;
        const start = touchStart;
        touchStart = null;
        if (dx <= dy) return;
        begin(e, start.x);
      }
      if (!drag || e.pointerId !== drag.id) return;
      pending = drag.start + (e.clientX - drag.x) / drag.width;
      seek();
    }
    function release(e: PointerEvent) {
      if (touchStart?.id === e.pointerId) touchStart = null;
      if (drag?.id !== e.pointerId) return;
      drag = null;
      delete surface.dataset.turning;
      seek();
    }
    function keys(e: KeyboardEvent) {
      if (!el.duration || drag) return;
      const direction = (
        { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 } as Record<string, number>
      )[e.key];
      if (!direction && e.key !== "Home" && e.key !== "End") return;
      e.preventDefault();
      choice = false;
      el.pause();
      pending =
        e.key === "Home"
          ? 0
          : e.key === "End"
            ? (frameCount - 1) / frameCount
            : (pending ?? el.currentTime / el.duration) + direction / 24;
      seek();
    }
    function toggle() {
      choice = el.paused;
      sync();
    }
    const button = controlRef.current!;
    const events = new AbortController();
    const options = { signal: events.signal };
    button.addEventListener("click", toggle, options);
    surface.addEventListener("pointerdown", down, options);
    surface.addEventListener("pointermove", move, options);
    surface.addEventListener("pointerup", release, options);
    surface.addEventListener("pointercancel", release, options);
    surface.addEventListener("lostpointercapture", release, options);
    surface.addEventListener("keydown", keys, options);
    el.addEventListener("seeked", seek, options);
    el.addEventListener("timeupdate", angle, options);
    reduced.addEventListener("change", sync, options);
    document.addEventListener("visibilitychange", sync, options);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(el);
    sync();
    return () => {
      observer.disconnect();
      events.abort();
    };
  }, []);
  return {
    film: (
      <div
        ref={dial}
        className="hx-turntable"
        role="slider"
        tabIndex={0}
        aria-valuemin={0}
        aria-valuemax={359}
        aria-valuenow={0}
        aria-label="Enamelled copper wire rotation in degrees"
        aria-describedby="spin-hint"
        data-cursor="Drag"
      >
        <video
          ref={video}
          muted
          loop
          playsInline
          preload="metadata"
          id="enamel-film"
          poster="/copper/enamel-loop.webp"
          aria-hidden="true"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        >
          <source
            media="(max-width: 900px), (pointer: coarse) and (max-height: 540px)"
            src="/copper/enamel-loop-small.mp4"
            type="video/mp4"
          />
          <source src="/copper/enamel-loop.mp4" type="video/mp4" />
        </video>
      </div>
    ),
    control: (
      <button
        ref={controlRef}
        type="button"
        className="film-toggle"
        aria-controls="enamel-film"
        aria-label={playing ? "Pause rotation" : "Play rotation"}
      >
        {playing ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
      </button>
    ),
  };
}
