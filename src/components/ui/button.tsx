import type { ReactNode } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Magnetic } from "@/components/motion/magnetic";
import { TransitionLink } from "@/components/nav/transition-link";

type Props = {
  href: string;
  children: ReactNode;
  variant?: "solid" | "ghost";
  cursor?: string;
  external?: boolean;
  /** Download the file at `href` under this file name instead of navigating. */
  download?: string;
};

/** Magnetic pill link. The arrow slides through on hover like wire through a die. */
export function ButtonLink({
  href,
  children,
  variant = "solid",
  cursor,
  external,
  download,
}: Props) {
  const cls = `action-pill group relative inline-flex h-14 items-center gap-3 overflow-hidden rounded-full px-7 text-[15px] font-medium transition-colors duration-500 ease-metal ${
    variant === "solid"
      ? "bg-copper text-ink hover:bg-copper-hot"
      : "border border-ash/30 text-ash hover:border-copper hover:text-copper"
  }`;
  const inner = (
    <>
      <span className="pill-label">{children}</span>
      {download ? (
        <span aria-hidden className="relative block size-4 overflow-hidden">
          <ArrowDown className="absolute inset-0 size-4 transition-transform duration-500 ease-metal group-hover:translate-y-4" />
          <ArrowDown className="absolute inset-0 size-4 -translate-y-4 transition-transform duration-500 ease-metal group-hover:translate-y-0" />
        </span>
      ) : (
        <span aria-hidden className="relative block size-4 overflow-hidden">
          <ArrowUpRight className="absolute inset-0 size-4 transition-transform duration-500 ease-metal group-hover:translate-x-4 group-hover:-translate-y-4" />
          <ArrowUpRight className="absolute inset-0 size-4 -translate-x-4 translate-y-4 transition-transform duration-500 ease-metal group-hover:translate-x-0 group-hover:translate-y-0" />
        </span>
      )}
    </>
  );
  return (
    <Magnetic>
      {download ? (
        <a href={href} download={download} data-cursor={cursor} className={cls}>
          {inner}
        </a>
      ) : external ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor={cursor}
          className={cls}
        >
          {inner}
        </a>
      ) : (
        <TransitionLink href={href} data-cursor={cursor} className={cls}>
          {inner}
        </TransitionLink>
      )}
    </Magnetic>
  );
}

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={`flex items-center gap-3 font-mono text-xs tracking-[0.25em] text-ash-dim uppercase ${className}`}
    >
      <span aria-hidden className="h-px w-8 bg-copper" />
      {children}
    </p>
  );
}
