"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

/**
 * Internal link that tags the navigation as a "page" transition, so every
 * page's <ViewTransition> plays the molten wipe, and fires the copper bead.
 */
export function TransitionLink({ onClick, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      transitionTypes={["page"]}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
          document.documentElement.dataset.routing = "";
        }
      }}
    />
  );
}
