"use client";

import { useEffect, useRef, type ElementType } from "react";

type Props = {
  text: string;
  as?: ElementType;
  className?: string;
  /** Animate on first paint (hero) instead of on scroll into view. */
  immediate?: boolean;
  /** Extra delay in ms before the first word moves. */
  delay?: number;
  /** Words (0-based) to render with the copper sheen. */
  accentWords?: number[];
};

/**
 * Heading whose words rise out of a mask. Words are split during render, so
 * the text is in the server HTML (good for SEO and LCP); motion is pure CSS
 * (see .kinetic in globals.css) and only the in-view trigger needs JS.
 */
export function KineticHeading({
  text,
  as: Tag = "h2",
  className = "",
  immediate,
  delay = 0,
  accentWords = [],
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (immediate) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.dataset.inview = "true";
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [immediate]);

  const words = text.split(" ");
  return (
    <Tag
      ref={ref}
      aria-label={text}
      className={`kinetic ${className}`}
      data-immediate={immediate ? "" : undefined}
      style={{ "--d": `${delay}ms` } as React.CSSProperties}
    >
      {words.map((w, i) => (
        // The space sits between the masks: inside an inline-block it collapses.
        <span key={i} aria-hidden>
          <span className="w">
            <span
              style={{ "--i": i } as React.CSSProperties}
              className={
                accentWords.includes(i) ? "text-copper-sheen pr-[0.08em] italic" : undefined
              }
            >
              {w}
            </span>
          </span>
          {i < words.length - 1 && " "}
        </span>
      ))}
    </Tag>
  );
}
