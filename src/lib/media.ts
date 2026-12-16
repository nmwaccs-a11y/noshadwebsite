/**
 * Editable images. Shared by the public site, the admin editor and the
 * server-side validation, so it must stay free of server-only imports.
 *
 * Two layers:
 * - The photo library (`media.library`): the studio photographs, by name.
 *   Replacing one changes it everywhere it appears.
 * - Placements (`media.pages`, `media.home`, `media.steps`, `media.logo`,
 *   `media.ceoPortrait`, team `members[].photo`): one spot on one page. Left
 *   untouched they show their usual library photo; set, they override it.
 *
 * Each slot is { src, alt, removed, width, height }:
 * - src "" and removed false: the standard (built-in or library) image.
 * - src set: an uploaded image (the 2400px variant; 640 and 1280 exist too).
 * - removed true: nothing is shown in that spot.
 */
export type ImageSlot = {
  src: string;
  alt: string;
  removed: boolean;
  width: number;
  height: number;
};

export const emptySlot: ImageSlot = { src: "", alt: "", removed: false, width: 0, height: 0 };

export function isImageSlot(value: unknown): value is ImageSlot {
  return (
    !!value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    "src" in value &&
    "removed" in value &&
    "alt" in value
  );
}

/** Built-in studio photographs and what they show (used as default alt text). */
export const studioDescriptions: Record<string, string> = {
  "copper-bus-bar": "Stack of flat, square-cut copper bus bars",
  "copper-wire": "Bound coil of bare copper wire",
  "copper-ingot": "Two cast copper ingots with rough upper surfaces",
  "copper-strip": "Roll of bare copper strip",
  "copper-furnace": "Illustration of a tilting crucible furnace with molten copper",
  "enameled-copper-wire": "Fine red enameled wire wound on a black reel",
  stock: "Copper strip, enameled wire and bus bars",
  detail: "Close view of copper windings between steel laminations",
  ribbon: "A strip of copper unfurling from a roll",
  motor: "Copper windings on a motor stator",
  portrait: "Motor stator with enameled copper windings",
  rods: "Bundle of round copper rods",
  lab: "Copper samples of increasing diameter",
};

export function studioImage(slug: string) {
  return Object.hasOwn(studioDescriptions, slug) ? slug : "stock";
}

/** Page top images: page key in content → site path and default photo. */
export const pageImages: Record<string, { path: string; image: string; label: string }> = {
  about: { path: "/about", image: "ribbon", label: "Our Story" },
  team: { path: "/about/team", image: "detail", label: "Our Team" },
  ceo: { path: "/about/ceo-message", image: "lab", label: "CEO Message" },
  products: { path: "/products", image: "stock", label: "Products" },
  manufacturing: { path: "/manufacturing", image: "detail", label: "Manufacturing" },
  services: { path: "/services", image: "motor", label: "Services" },
  careers: { path: "/careers", image: "copper-wire", label: "Careers" },
  contact: { path: "/contact", image: "stock", label: "Contact" },
};

export function pageKeyFor(path: string) {
  return Object.keys(pageImages).find((key) => pageImages[key].path === path);
}

/** The usual photo for each placement, for the editor's previews. */
export const placementDefaults: Record<string, string> = {
  ...Object.fromEntries(Object.entries(pageImages).map(([k, v]) => ["media.pages." + k, v.image])),
  "media.home.story": "motor",
  "media.home.storyDetail": "detail",
  "media.home.quality": "portrait",
  "media.steps.furnace": "copper-furnace",
  "media.steps.ingot": "copper-ingot",
  "media.steps.drawing": "copper-wire",
  "media.steps.enameling": "enameled-copper-wire",
  "media.steps.lab": "lab",
};

type Media = {
  library: Record<string, ImageSlot>;
  [group: string]: unknown;
};

export type ResolvedImage =
  | { kind: "studio"; key: string; alt: string }
  | { kind: "upload"; src: string; srcSet: string; alt: string; width: number; height: number }
  | { kind: "removed" };

function fromSlot(slot: ImageSlot | undefined, fallbackAlt: string): ResolvedImage | null {
  if (!slot) return null;
  if (slot.removed) return { kind: "removed" };
  if (slot.src)
    return {
      kind: "upload",
      src: slot.src,
      srcSet: uploadSrcSet(slot.src),
      alt: slot.alt || fallbackAlt,
      width: slot.width || 2400,
      height: slot.height || 1600,
    };
  return null;
}

/**
 * What to show for a spot: the placement override if one is set, else the
 * library photo `key` (replaced, removed or built-in).
 */
export function resolveImage(
  media: Media | undefined,
  key: string,
  placement?: ImageSlot,
  alt?: string,
): ResolvedImage {
  const studio = studioImage(key);
  const fallbackAlt = alt ?? studioDescriptions[studio];
  const own = fromSlot(placement, placement?.alt || fallbackAlt);
  if (own) return own;
  const library = media?.library?.[studio];
  const shared = fromSlot(library, library?.alt || fallbackAlt);
  if (shared) return shared;
  return { kind: "studio", key: studio, alt: library?.alt || fallbackAlt };
}

/** Uploads are stored at three widths; src is the widest. */
export const uploadWidths = [640, 1280, 2400] as const;

export function uploadSrcSet(src: string) {
  if (!/-2400\.webp$/.test(src)) return src;
  return uploadWidths.map((w) => src.replace(/-2400\.webp$/, `-${w}.webp`) + ` ${w}w`).join(", ");
}

/** Where uploads may live: the site's own /uploads route, or the Supabase bucket. */
export const uploadBucket = "website-media";
export const uploadName =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-(640|1280|2400)\.webp$/;

export function allowedUploadUrl(src: string, supabaseUrl?: string) {
  const name = src.split("/").pop() ?? "";
  if (!uploadName.test(name) || !name.endsWith("-2400.webp")) return false;
  if (src === "/uploads/" + name) return true;
  return Boolean(
    supabaseUrl &&
    src === supabaseUrl.replace(/\/$/, "") + `/storage/v1/object/public/${uploadBucket}/` + name,
  );
}
