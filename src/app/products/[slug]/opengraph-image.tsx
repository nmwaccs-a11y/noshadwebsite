import { ogImage, ogSize } from "@/lib/og";
import { getProduct, products } from "@/lib/content";

export const alt = "Noshad Group product";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProduct(slug);
  return ogImage({ eyebrow: "Copper products", title: p?.name ?? "Products" });
}
