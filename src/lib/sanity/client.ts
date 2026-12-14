import { createClient } from "next-sanity";
import { createImageUrlBuilder, type SanityImageSource } from "@sanity/image-url";

export const sanityConfig = {
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production",
  apiVersion: "2026-01-01",
};

export const isSanityConfigured = sanityConfig.projectId.length > 0;

/** Null until NEXT_PUBLIC_SANITY_PROJECT_ID is set in .env.local. */
export const sanityClient = isSanityConfigured
  ? createClient({ ...sanityConfig, useCdn: true })
  : null;

export function urlFor(source: SanityImageSource) {
  return createImageUrlBuilder(sanityConfig).image(source);
}
