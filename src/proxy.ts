import { NextResponse, type NextRequest } from "next/server";
import legacy from "@content/redirects.json";
import data from "@content/site-data.json";

type Rule = { from: string; to: string; query?: Record<string, string> };
const rules = legacy.redirects as Rule[];
const slugs = new Set(data.products.map((p) => p.slug));

/**
 * 1. Old PHP URLs → clean URLs with a true 301, dropping the old base64
 *    query string (e.g. /detail.php?id=MQ== → /products/copper-bus-bar).
 *    Rules come from content/redirects.json; the first match wins, so rules
 *    with a query are listed before their plain fallbacks.
 * 2. Unknown product slugs get a real 404 status (a streamed page would
 *    otherwise send 200 with the not-found UI).
 */
export function proxy(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;

  if (pathname.endsWith(".php")) {
    // The old site sometimes used a bare value as a key (products.php?MQ==&cat=MQ==).
    const rule = rules.find(
      (r) =>
        r.from === pathname &&
        Object.entries(r.query ?? {}).every(([k, v]) => searchParams.get(k) === v),
    );
    if (rule) return NextResponse.redirect(new URL(rule.to, req.url), 301);
  }

  const product = pathname.match(/^\/products\/([^/]+)$/);
  if (product && !slugs.has(product[1]) && !product[1].startsWith("opengraph-image")) {
    return NextResponse.rewrite(new URL("/__not-found", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/:file*.php", "/products/:slug"],
};
