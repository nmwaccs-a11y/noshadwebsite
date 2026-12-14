"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";

/**
 * Click-to-load map. Google Maps is heavy and sets third-party cookies, so
 * nothing loads until the visitor asks. Until then: a drawn "survey" plate.
 */
export function MapFacade({
  embed,
  link,
  lat,
  lng,
  loadLabel,
  openLabel,
}: {
  embed: string;
  link: string;
  lat: number;
  lng: number;
  loadLabel: string;
  openLabel: string;
}) {
  const [on, setOn] = useState(false);
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] border border-line bg-ink-2">
      {on ? (
        <iframe
          src={embed}
          title="Map: Noshad Metal Works, Gujranwala"
          className="absolute inset-0 size-full [filter:grayscale(1)_invert(0.92)_sepia(0.35)_hue-rotate(-10deg)]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <>
          <svg
            aria-hidden
            viewBox="0 0 400 300"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 size-full text-ink-3"
          >
            {Array.from({ length: 16 }, (_, i) => (
              <path
                key={i}
                d={`M0 ${i * 20} L400 ${i * 20 - 40}`}
                stroke="currentColor"
                fill="none"
              />
            ))}
            <path
              d="M-20 210 C 120 190 220 120 420 90"
              stroke="#7a3b1e"
              strokeWidth="6"
              fill="none"
            />
            <circle cx="210" cy="148" r="40" fill="none" stroke="#d9874e" strokeDasharray="3 6" />
          </svg>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full text-copper">
            <MapPin
              size={38}
              aria-hidden
              className="drop-shadow-[0_0_14px_rgb(217_135_78_/_0.8)]"
            />
          </div>
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-3 p-5">
            <p className="font-mono text-xs text-ash-dim">
              {lat.toFixed(4)}° N, {lng.toFixed(4)}° E
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setOn(true)}
                className="h-10 rounded-full bg-ash px-4 text-sm text-ink transition-colors hover:bg-copper-hot"
              >
                {loadLabel}
              </button>
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center rounded-full border border-line px-4 text-sm hover:border-copper"
              >
                {openLabel}
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
