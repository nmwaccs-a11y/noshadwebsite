import "server-only";
import { randomUUID } from "node:crypto";
import { readFile, rename, writeFile, unlink } from "node:fs/promises";
import { join } from "node:path";
import { cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { baseContent, contentModel, type SiteContent } from "./content";

export const contentTag = "website-content";
export type Publication = { revision: string; content: SiteContent };
// The path is only known at run time; the turbopackIgnore comments below keep
// the bundler from tracing (and shipping) the whole project because of it.
const localFile =
  process.env.NMW_CONTENT_FILE ||
  join(/* turbopackIgnore: true */ process.cwd(), ".site-content.json");
const initial: Publication = { revision: "initial", content: baseContent };

/**
 * Content saved before a field existed (e.g. the image slots) is filled in
 * from the built-in content, so the site and editor always see every field.
 */
function withDefaults(stored: unknown, base: unknown): unknown {
  if (Array.isArray(base)) {
    if (!Array.isArray(stored)) return base;
    const model = base[0];
    return stored.map((item, i) =>
      model && typeof model === "object" ? withDefaults(item, base[i] ?? model) : item,
    );
  }
  if (base && typeof base === "object") {
    if (!stored || typeof stored !== "object" || Array.isArray(stored)) return base;
    const merged: Record<string, unknown> = { ...(stored as Record<string, unknown>) };
    for (const [key, value] of Object.entries(base)) merged[key] = withDefaults(merged[key], value);
    return merged;
  }
  return stored === undefined || (stored === null && base !== null) ? base : stored;
}

function complete(publication: Publication): Publication {
  return {
    revision: publication.revision,
    content: withDefaults(publication.content, baseContent) as SiteContent,
  };
}
let writeQueue = Promise.resolve();

function database() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key
    ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
    : null;
}

export function storageReady() {
  return (
    process.env.VERCEL !== "1" ||
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY)
  );
}

export async function readPublication(): Promise<Publication> {
  const db = database();
  if (db) {
    const { data, error } = await db
      .from("website_content")
      .select("revision, content")
      .eq("id", 1)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data
      ? complete({ revision: data.revision, content: data.content ?? baseContent })
      : initial;
  }
  if (process.env.VERCEL === "1") return initial;
  try {
    return complete(
      JSON.parse(await readFile(/* turbopackIgnore: true */ localFile, "utf8")) as Publication,
    );
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return initial;
    throw error;
  }
}

export async function loadContent() {
  "use cache";
  cacheTag(contentTag);
  return (await readPublication()).content;
}

export async function loadSite() {
  return contentModel(await loadContent());
}

/** Compare revisions so publishing in a second tab cannot silently overwrite the first. */
export async function publishContent(content: SiteContent, revision: string) {
  if (!storageReady()) throw new Error("Persistent storage is unconfigured.");
  const next: Publication = { content, revision: randomUUID() };
  const db = database();
  if (db) {
    const { data, error } = await db
      .from("website_content")
      .update(next)
      .eq("id", 1)
      .eq("revision", revision)
      .select("revision")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? next : null;
  }

  const pending = writeQueue.then(async () => {
    if ((await readPublication()).revision !== revision) return null;
    const temporary = localFile + "." + next.revision + ".tmp";
    try {
      await writeFile(/* turbopackIgnore: true */ temporary, JSON.stringify(next, null, 2), {
        flag: "wx",
        mode: 0o600,
      });
      await rename(/* turbopackIgnore: true */ temporary, localFile);
    } finally {
      await unlink(/* turbopackIgnore: true */ temporary).catch(() => undefined);
    }
    return next;
  });
  writeQueue = pending.then(
    () => undefined,
    () => undefined,
  );
  return pending;
}
