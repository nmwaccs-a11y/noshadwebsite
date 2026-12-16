import { ogImage, ogSize } from "@/lib/og";
import { loadSite } from "@/lib/content-store";

export const alt = "Noshad Metal Works";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image() {
  const { company, site } = await loadSite();
  return ogImage({
    eyebrow: `${company.location.city}, ${company.location.country}`,
    title: site.home.heroEyebrow,
  });
}
