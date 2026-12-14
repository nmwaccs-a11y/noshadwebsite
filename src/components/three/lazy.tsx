"use client";

import dynamic from "next/dynamic";

// WebGL never runs on the server and never blocks first paint: three.js is
// code-split and loaded after the page is interactive. The fallback is a
// CSS-only molten glow so the space is never empty.
const Glow = () => (
  <div
    aria-hidden
    className="absolute inset-0 animate-pulse bg-[radial-gradient(40%_40%_at_50%_50%,rgb(217_135_78_/_0.25),transparent_70%)]"
  />
);

export const CopperCoil = dynamic(() => import("./copper-coil"), { ssr: false, loading: Glow });
export const ProductViewer = dynamic(() => import("./product-viewer"), {
  ssr: false,
  loading: Glow,
});
