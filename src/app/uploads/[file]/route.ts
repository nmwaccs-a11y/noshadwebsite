import { readLocalImage } from "@/lib/media-store";

/**
 * Serves images uploaded from /admin when no Supabase bucket is configured
 * (local and self-hosted setups). Files added at run time can't live in
 * public/, which Next.js only serves as it was at build time.
 */
export async function GET(_: Request, { params }: RouteContext<"/uploads/[file]">) {
  const { file } = await params;
  const data = await readLocalImage(file);
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": "image/webp",
      // Names are random and never reused, so they can be cached for good.
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
}
