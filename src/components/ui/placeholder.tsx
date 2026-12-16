"use client";

import { useWebsiteContent } from "@/components/providers/website-content";

/**
 * Clearly labelled gap where the client still has to supply content.
 * Listed in CONTENT_AUDIT.md. Hidden site-wide when
 * site.settings.showPlaceholders is false.
 */
export function Placeholder({ what, className = "" }: { what: string; className?: string }) {
  const { showPlaceholders, site } = useWebsiteContent();
  if (!showPlaceholders) return null;
  return (
    <div
      role="note"
      className={`rounded-xl border border-dashed border-verdigris/50 bg-verdigris/[0.06] px-4 py-3 text-sm ${className}`}
    >
      <span className="mr-2 font-mono text-[11px] tracking-[0.18em] text-verdigris uppercase">
        {site.placeholderLabel}
      </span>
      <span className="text-ash-dim">{what}</span>
    </div>
  );
}
