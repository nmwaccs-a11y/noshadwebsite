"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";

type Props = { children: ReactNode; as?: ElementType; className?: string };

/**
 * Paragraph whose lines rise out of their masks in step with the scroll
 * (scrubbed, so the motion follows the reader both ways). The ranges are
 * clamped, so text near the end of a page still finishes.
 */
export function LineReveal({ children, as: Tag = "p", className }: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        SplitText.create(ref.current, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 115,
              ease: "none",
              stagger: 0.12,
              scrollTrigger: {
                trigger: ref.current,
                start: "clamp(top bottom)",
                end: "clamp(top 50%)",
                scrub: 0.5,
              },
            }),
        });
      });
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className} data-lines="">
      {children}
    </Tag>
  );
}
