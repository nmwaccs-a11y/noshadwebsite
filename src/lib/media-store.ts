import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp, { type Metadata } from "sharp";
import { createClient } from "@supabase/supabase-js";
import { allowedUploadUrl, uploadBucket, uploadName, uploadWidths } from "./media";

/**
 * Image uploads from /admin. Every upload is decoded and re-encoded with
 * sharp (which strips metadata and rejects anything that is not a real
 * image), then stored as WebP at 640, 1280 and 2400px wide:
 * - with Supabase configured, in the public `website-media` bucket;
 * - otherwise in a local folder served by /uploads/[file].
 */
const localDir =
  process.env.NMW_UPLOADS_DIR || join(/* turbopackIgnore: true */ process.cwd(), ".uploads");
const maxBytes = 8 * 1024 * 1024;
const maxPixels = 60_000_000;
const formats = ["jpeg", "png", "webp", "avif", "gif", "tiff"];

function bucket() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  }).storage.from(uploadBucket);
}

export class UploadError extends Error {}

export async function storeImage(file: File) {
  if (file.size === 0) throw new UploadError("That file is empty.");
  if (file.size > maxBytes) throw new UploadError("Images must be 8 MB or smaller.");
  const input = Buffer.from(await file.arrayBuffer());

  let meta: Metadata;
  try {
    meta = await sharp(input, { limitInputPixels: maxPixels }).metadata();
  } catch {
    throw new UploadError("That file is not an image this site can use.");
  }
  if (!meta.format || !formats.includes(meta.format) || !meta.width || !meta.height)
    throw new UploadError("Use a JPEG, PNG, WebP or AVIF image.");

  const id = randomUUID();
  const store = bucket();
  let size = { width: 0, height: 0 };
  for (const width of uploadWidths) {
    const { data, info } = await sharp(input, { limitInputPixels: maxPixels, animated: false })
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
    const name = `${id}-${width}.webp`;
    if (width === 2400) size = { width: info.width, height: info.height };
    if (store) {
      const { error } = await store.upload(name, data, {
        contentType: "image/webp",
        cacheControl: "31536000",
        upsert: false,
      });
      if (error) throw new Error(error.message);
    } else {
      await mkdir(/* turbopackIgnore: true */ localDir, { recursive: true });
      await writeFile(/* turbopackIgnore: true */ join(localDir, name), data, { flag: "wx" });
    }
  }
  const name = `${id}-2400.webp`;
  const src = store ? store.getPublicUrl(name).data.publicUrl : "/uploads/" + name;
  return { src, ...size };
}

/** Delete uploads (all three widths) that the published site no longer uses. */
export async function deleteImages(urls: string[]) {
  const names = urls
    .filter((src) => allowedUploadUrl(src, process.env.NEXT_PUBLIC_SUPABASE_URL))
    .flatMap((src) => {
      const base = src
        .split("/")
        .pop()!
        .replace(/-2400\.webp$/, "");
      return uploadWidths.map((w) => `${base}-${w}.webp`);
    });
  if (!names.length) return;
  const store = bucket();
  if (store) {
    const { error } = await store.remove(names);
    if (error) console.error("Removing unused images failed", error.message);
    return;
  }
  await Promise.all(
    names.map((name) =>
      unlink(/* turbopackIgnore: true */ join(localDir, name)).catch(() => undefined),
    ),
  );
}

/** For the local /uploads route. Returns null for anything that isn't an upload. */
export async function readLocalImage(name: string) {
  if (!uploadName.test(name)) return null;
  try {
    return await readFile(/* turbopackIgnore: true */ join(localDir, name));
  } catch {
    return null;
  }
}

/** Every uploaded image a content document refers to. */
export function uploadsIn(value: unknown, found: string[] = []): string[] {
  if (typeof value === "string") {
    if (allowedUploadUrl(value, process.env.NEXT_PUBLIC_SUPABASE_URL)) found.push(value);
  } else if (Array.isArray(value)) value.forEach((item) => uploadsIn(item, found));
  else if (value && typeof value === "object")
    Object.values(value).forEach((item) => uploadsIn(item, found));
  return found;
}
