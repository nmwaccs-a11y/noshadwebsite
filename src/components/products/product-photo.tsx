import { ProductDrawing } from "./product-drawing";

const descriptions: Record<string, string> = {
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

// The studio exports are already encoded at each size. Select them directly
// so fine wire details never go through a second lossy conversion.
export function ProductPhoto({
  slug,
  className = "",
  alt = descriptions[slug],
  sizes = "(max-width: 850px) 100vw, 48vw",
  eager = false,
}: {
  slug: string;
  className?: string;
  alt?: string;
  sizes?: string;
  eager?: boolean;
}) {
  if (!Object.hasOwn(descriptions, slug))
    return <ProductDrawing slug={slug} className={className} />;
  const portrait = slug === "portrait";
  const srcSet = [576, 1080, 1536, 3840].map((size) => {
    const width = portrait ? (size * 2) / 3 : size;
    const folder = size === 3840 ? "" : size + "/";
    return `/copper/${folder}${slug}.webp ${width}w`;
  });
  return (
    <picture className={`product-photo ${className}`}>
      <source type="image/webp" srcSet={srcSet.join(", ")} sizes={sizes} />
      <img
        src={`/copper/1536/${slug}.webp`}
        width={portrait ? 2560 : 3840}
        height={portrait ? 3840 : 2560}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        decoding="async"
        alt={alt}
      />
    </picture>
  );
}
