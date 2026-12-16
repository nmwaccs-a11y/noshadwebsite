"use client";

import Image from "next/image";
import { Expand, X, ZoomIn, ZoomOut } from "lucide-react";
import { useRef, useState } from "react";
import { ProductPhoto, useSiteImage } from "./product-photo";

export function ProductCloseup({ slug, name }: { slug: string; name: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const image = useSiteImage(slug);

  function toggleZoom() {
    setZoomed(!zoomed);
    if (!zoomed) {
      requestAnimationFrame(() => {
        const area = viewport.current;
        if (area)
          area.scrollTo(
            (area.scrollWidth - area.clientWidth) / 2,
            (area.scrollHeight - area.clientHeight) / 2,
          );
      });
    }
  }

  if (image.kind === "removed") return null;
  const full = image.kind === "upload" ? image.src : `/copper/${image.key}.webp`;

  return (
    <>
      <button
        type="button"
        className="relative self-center"
        aria-label={`Enlarge ${name} image`}
        aria-haspopup="dialog"
        onClick={() => {
          setExpanded(true);
          dialog.current?.showModal();
        }}
      >
        <ProductPhoto slug={slug} className="inside-photo" eager />
        <span className="absolute top-3 right-3 grid size-10 place-items-center rounded-full border border-white/50 bg-black/40 text-white backdrop-blur-sm">
          <Expand size={17} aria-hidden />
        </span>
      </button>
      <dialog
        ref={dialog}
        aria-label={name}
        className="photo-dialog m-auto h-dvh max-h-none w-screen max-w-none bg-[#111110] text-white"
        data-lenis-prevent
        onClose={() => {
          setExpanded(false);
          setZoomed(false);
        }}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center gap-3 px-4 py-3 sm:px-8">
            <span className="mr-auto font-mono text-xs tracking-wider uppercase">{name}</span>
            <button
              type="button"
              aria-label={zoomed ? "Fit image" : "Zoom in"}
              className="grid size-11 shrink-0 place-items-center rounded-full border border-white/50"
              onClick={toggleZoom}
            >
              {zoomed ? <ZoomOut size={19} /> : <ZoomIn size={19} />}
            </button>
            <button
              type="button"
              aria-label="Close image"
              className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-black"
              onClick={() => dialog.current?.close()}
            >
              <X size={20} />
            </button>
          </div>
          <div ref={viewport} className="min-h-0 flex-1 overflow-auto overscroll-contain">
            {expanded && (
              <Image
                unoptimized
                loading="eager"
                src={full}
                width={image.kind === "upload" ? image.width : 3840}
                height={image.kind === "upload" ? image.height : 2560}
                alt={name}
                className={
                  zoomed
                    ? "mx-auto w-[max(180vw,210dvh)] max-w-none"
                    : "size-full object-contain pb-5"
                }
              />
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
