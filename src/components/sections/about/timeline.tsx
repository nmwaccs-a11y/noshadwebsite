"use client";

import { useRef, useState, useEffect } from "react";
import { motion, useMotionValue, animate, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Placeholder } from "@/components/ui/placeholder";
import { useWebsiteContent } from "@/components/providers/website-content";

type Item = { year: string; title: string; body: string };

/**
 * Draggable timeline. The copper wire is the track; each year is a bead on it.
 * Drag (mouse or touch), or use the arrow buttons / keyboard.
 */
export function Timeline({
  items,
  hint,
  pending,
}: {
  items: Item[];
  hint: string;
  pending: string;
}) {
  const { showPlaceholders } = useWebsiteContent();
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const x = useMotionValue(0);
  const reduce = useReducedMotion();
  const [limit, setLimit] = useState(0);

  useEffect(() => {
    const measure = () => {
      if (!viewport.current || !track.current) return;
      const left = Math.min(0, viewport.current.clientWidth - track.current.scrollWidth);
      setLimit(left);
      if (x.get() < left) x.set(left);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport.current!);
    observer.observe(track.current!);
    return () => observer.disconnect();
  }, [x]);

  const step = (dir: 1 | -1) => {
    const card = track.current?.querySelector("li")?.clientWidth ?? 400;
    const next = Math.max(limit, Math.min(0, x.get() - dir * (card + 24)));
    animate(x, next, reduce ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 22 });
  };

  return (
    <div>
      <div className="mb-8 flex items-center justify-between px-5 md:px-10">
        <p className="font-mono text-xs tracking-[0.2em] text-ash-dim uppercase">{hint}</p>
        <div className="flex gap-2">
          {([-1, 1] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => step(d)}
              aria-label={d < 0 ? "Earlier" : "Later"}
              className="grid size-12 place-items-center rounded-full border border-line transition-colors hover:border-copper hover:text-copper"
            >
              {d < 0 ? <ArrowLeft size={18} /> : <ArrowRight size={18} />}
            </button>
          ))}
        </div>
      </div>

      <div ref={viewport} className="overflow-hidden" data-cursor="Drag">
        <motion.ol
          ref={track}
          drag="x"
          dragConstraints={{ left: limit, right: 0 }}
          dragElastic={0.08}
          style={{ x }}
          className="relative flex w-max cursor-grab touch-pan-y gap-6 px-5 pt-10 active:cursor-grabbing md:px-10"
        >
          {/* the wire */}
          <span
            aria-hidden
            className="absolute top-[3.1rem] right-0 left-0 h-px bg-gradient-to-r from-oxide via-copper to-copper-hot"
          />
          {items.map((it) => (
            <li key={it.year} className="relative w-[78vw] shrink-0 select-none sm:w-[420px]">
              <span
                aria-hidden
                className="relative z-[1] mb-10 block size-5 rounded-full border-2 border-copper bg-ink shadow-[0_0_20px_rgb(217_135_78_/_0.6)]"
              />
              <p className="mb-4 text-copper-sheen font-display text-[clamp(4.5rem,9vw,8rem)] leading-none">
                {it.year}
              </p>
              <h3 className="mb-3 text-2xl">{it.title}</h3>
              <p className="max-w-[36ch] text-ash-dim">{it.body}</p>
            </li>
          ))}
          {showPlaceholders && (
            <li className="relative w-[78vw] shrink-0 sm:w-[420px]">
              <span
                aria-hidden
                className="relative z-[1] mb-10 block size-5 rounded-full border-2 border-dashed border-verdigris bg-ink"
              />
              <p className="mb-4 font-display text-[clamp(4.5rem,9vw,8rem)] leading-none text-ink-3">
                —
              </p>
              <Placeholder what={pending} />
            </li>
          )}
        </motion.ol>
      </div>
    </div>
  );
}
