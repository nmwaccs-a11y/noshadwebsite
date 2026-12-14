import "server-only";
import { headers } from "next/headers";

/**
 * Lightweight spam protection, no third-party script needed:
 *  1. Honeypot: a hidden field humans never fill.
 *  2. Time trap: bots submit instantly; humans take a few seconds.
 *  3. Per-IP rate limit (in memory: per server instance; use Redis/KV on
 *     multi-instance hosting, or enable Cloudflare Turnstile).
 */
const MIN_FILL_MS = 3000;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

export async function isSpam(form: FormData): Promise<boolean> {
  if (String(form.get("website") ?? "").length > 0) return true;

  const started = Number(form.get("startedAt"));
  if (!Number.isFinite(started) || Date.now() - started < MIN_FILL_MS) return true;

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}
