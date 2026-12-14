import Image from "next/image";
import { ProductDrawing } from "./product-drawing";
const photos = new Set([
  "copper-bus-bar",
  "copper-wire",
  "copper-ingot",
  "copper-strip",
  "copper-furnace",
  "enameled-copper-wire",
  "stock",
  "detail",
  "ribbon",
  "motor",
]);
export function ProductPhoto({
  slug,
  className = "",
  alt = "",
}: {
  slug: string;
  className?: string;
  alt?: string;
}) {
  if (!photos.has(slug)) return <ProductDrawing slug={slug} className={className} />;
  return (
    <span className={"product-photo " + className}>
      <Image
        src={`/copper/${slug}.webp`}
        width={1536}
        height={1024}
        sizes="(max-width: 760px) 96vw, 45vw"
        alt={alt}
        unoptimized
      />
    </span>
  );
}
