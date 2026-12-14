import { ogImage, ogSize } from "@/lib/og";
import { company, site } from "@/lib/content";

export const alt = site.home.meta.title;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    eyebrow: `${company.location.city}, ${company.location.country}`,
    title: site.home.heroEyebrow,
  });
}
