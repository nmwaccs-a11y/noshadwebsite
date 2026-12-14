import { createBrowserClient } from "@supabase/ssr";

/** Supabase client for Client Components. */
export function createSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Supabase env vars are not set (see .env.example).");
  return createBrowserClient(url, key);
}
