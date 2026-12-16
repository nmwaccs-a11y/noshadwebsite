"use client";

import { useWebsiteContent } from "@/components/providers/website-content";
import { resolveImage, studioImage, type ImageSlot, type ResolvedImage } from "@/lib/media";

export { studioImage };

type Media = Parameters<typeof resolveImage>[0];

/** The slot at a dotted path inside `media`, e.g. "pages.about" or "steps.lab". */
function placementSlot(media: Media, placement?: string) {
  if (!media || !placement) return undefined;
  return placement
    .split(".")
    .reduce<unknown>((at, key) => (at as Record<string, unknown> | undefined)?.[key], media) as
    ImageSlot | undefined;
}

/** Resolve the image a spot shows, from the published content. */
export function useSiteImage(slug: string, placement?: string, alt?: string): ResolvedImage {
  const { content } = useWebsiteContent();
  const media = (content as { media?: Media }).media;
  return resolveImage(media, slug, placementSlot(media, placement), alt);
}

// The studio exports are already encoded at each size. Select them directly
// so fine wire details never go through a second lossy conversion.
/**
 * A photograph. `slug` names the usual library photo; `placement` (a path in
 * the content's `media`, such as "pages.about") lets this one spot carry its
 * own image. Images replaced or removed in /admin are honoured here.
 */
export function ProductPhoto({
  slug: requested,
  placement,
  className = "",
  alt,
  sizes = "(max-width: 850px) 100vw, 48vw",
  eager = false,
}: {
  slug: string;
  placement?: string;
  className?: string;
  alt?: string;
  sizes?: string;
  eager?: boolean;
}) {
  const image = useSiteImage(requested, placement, alt);
  if (image.kind === "removed") return null;

  const loading = eager ? "eager" : "lazy";
  const fetchPriority = eager ? "high" : "auto";
  if (image.kind === "upload")
    return (
      <picture className={`product-photo ${className}`}>
        { }
        <img
          src={image.src}
          srcSet={image.srcSet}
          sizes={sizes}
          width={image.width}
          height={image.height}
          loading={loading}
          fetchPriority={fetchPriority}
          decoding="async"
          alt={image.alt}
        />
      </picture>
    );

  const slug = image.key;
  const portrait = slug === "portrait";
  const srcSet = [576, 1080, 1536, 3840].map((size) => {
    const width = portrait ? (size * 2) / 3 : size;
    const folder = size === 3840 ? "" : size + "/";
    return `/copper/${folder}${slug}.webp ${width}w`;
  });
  return (
    <picture className={`product-photo ${className}`}>
      <source type="image/webp" srcSet={srcSet.join(", ")} sizes={sizes} />
      { }
      <img
        src={`/copper/1536/${slug}.webp`}
        width={portrait ? 2560 : 3840}
        height={portrait ? 3840 : 2560}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding="async"
        alt={image.alt}
      />
    </picture>
  );
}
