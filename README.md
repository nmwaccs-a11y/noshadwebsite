# Noshad Group: website

The new website for **Noshad Group of Companies / Noshad Metal Works (Pvt) Ltd**, copper manufacturers in Mian Sansi, Gujranwala, since 1976.

Read these first:

- [`CONTENT_AUDIT.md`](CONTENT_AUDIT.md): what was taken from the old site, what is broken or unconfirmed, and the **NEEDS CLIENT INPUT** list.
- [`SITEMAP_AND_CONCEPT.md`](SITEMAP_AND_CONCEPT.md): the sitemap, the "Drawn from Fire" art direction and why this stack was chosen.

---

## 1. Setup

You need **Node.js 24** (npm 11 comes with it).

```powershell
npm install
copy .env.example .env.local   # optional: every value can stay empty
npm run dev                    # http://localhost:3000
```

| Command          | What it does                                         |
| ---------------- | ---------------------------------------------------- |
| `npm run dev`    | Development server with hot reload                   |
| `npm run build`  | Production build (all pages are prerendered)         |
| `npm run start`  | Serve the production build (`-- -p 3100` for a port) |
| `npm run check`  | Typecheck + ESLint + Prettier check                  |
| `npm run format` | Format everything with Prettier                      |
| `npm run verify` | Check animation libraries and product image files    |

`npm install` prints an `EBADENGINE` warning for `jsdom` (it wants Node 24.15+) and `npm audit` lists issues in Sanity's command-line tools. Neither affects the website. Sanity is installed but not used yet.

## 2. Environment variables

All optional. The site runs with none of them.

| Variable                                                   | Used for                                                                                                                                       |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                                     | Canonical URLs, sitemap, Open Graph. Defaults to `site.settings.siteUrl` in the content file                                                   |
| `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL` | Emailing the enquiry, quote and career forms through [Resend](https://resend.com). `CONTACT_FROM_EMAIL` must be on a domain verified in Resend |

**Without the Resend keys, the forms are validated and accepted, but nothing is emailed.** The success message then says "Email delivery is not configured yet." Set the keys before launch.

## 3. Editing content

The site starts with [`content/site-data.json`](content/site-data.json). You can publish edits to that content from `/admin`.

- Run `npm run admin:setup` to create a private access key in `.env.local`. Restart Next.js, open `/admin`, and enter that key.
- Edit a section and choose **Publish changes**. Local publications are saved in `.site-content.json`, which is excluded from Git.
- On Vercel, run [the content migration](supabase/migrations/20261216000000_website_content.sql) in your Supabase project and configure `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and a separately generated `NMW_ADMIN_ACCESS_KEY` as server environment variables. The service role key and admin key stay private. Redeploy to apply the settings.
- **Images.** Every photo on the site can be replaced, removed or reset from the editor: each page's top image is in that page's section, shared photos (used on several pages) are under **Photo library**, and the logo is under **Shared settings**. Team photos and the CEO portrait show initials until a photo is uploaded. Uploads (JPEG, PNG, WebP or AVIF, up to 8 MB) are re-encoded to WebP at 640, 1280 and 2400px. Locally they are stored in `.uploads/` (excluded from Git) and served from `/uploads/`; with Supabase they go to the public `website-media` bucket ([migration](supabase/migrations/20261217000000_website_media.sql)). An image only appears on the site once you publish, and files a publish no longer uses are deleted. The hero film and 3D model are not editable here.
- The editor covers the existing page and product records. Route identifiers stay fixed. Publishing affects the connected environment only.

- Every text field has an `original` (verbatim from the old site) and a `rewrite`. The site shows `rewrite` when it exists, otherwise `original`. To go back to the old wording, delete the `rewrite`.
- `site.*` holds the interface copy (navigation, page titles, buttons, the manufacturing steps, footer).
- `products[]` holds the catalogue. A new entry with a new `slug` gets its own page, sitemap entry, Open Graph image and Product structured data automatically. Add matching WebP files and a description in `src/components/products/product-photo.tsx`.
- `facts` are the only numbers allowed to count up on screen. Only add figures the client has confirmed.
- `quality`, `affiliations` and award text are kept but **not shown** until the client confirms them (see the audit).
- Draft notices are hidden by default. Use `site.settings.showPlaceholders` for internal reviews.
- `site.settings.whatsapp`: the number is taken from the listed mobile, +92 321 3700000, and is not confirmed. While placeholders are on, the button shows with a "Content pending" note. Once `showPlaceholders` is `false`, it only appears if `confirmed` is `true`.
- [`content/redirects.json`](content/redirects.json): the 301 map from the old `.php` URLs (handled by `src/proxy.ts`). The first matching rule wins.
- **Company profile PDF:** `public/downloads/noshad-group-company-profile.pdf`, offered on the About page. To update it, replace that file (keep the name) and adjust `site.about.profileDownload.meta` (pages and size) in the content file.
- **Favicon and app icons** (`src/app/favicon.ico`, `icon1.png`, `icon2.png`, `apple-icon.png`) are generated from `public/copper/nmwlogo.jpg`. If the logo changes, run `node scripts/make-icons.mjs`.

After editing, run `npm run build`. A typo in the JSON will fail the build rather than the live site.

**Studio imagery.** The stills in `public/copper` are generated product illustrations, including a representative furnace. The landscape masters are 3840 × 2560 and the portrait is 2560 × 3840, upscaled from 1536-pixel originals. Keep the 576, 1080 and 1536 subfolders in sync with each master (the folder names give the long edge in pixels). Product pages open the master on demand. The homepage and menu use responsive stills from the same set.

## 4. Deploying

**Vercel (recommended).** Import the repository, keep the defaults (framework: Next.js), add the environment variables, deploy. Then:

1. Point `noshadgroup.com.pk` at Vercel and set `NEXT_PUBLIC_SITE_URL`.
2. Check that a few old URLs redirect, e.g. `/profile.php` → `/about` and `/detail.php?id=MQ==` → `/products/copper-bus-bar`.
3. Submit `https://noshadgroup.com.pk/sitemap.xml` in Google Search Console.

**Any Node host** (a VPS, Netlify, Render, etc.): `npm ci && npm run build && npm run start`. The site needs a Node server for the redirects, forms and Open Graph images; a static export won't work.

The old site's admin area (`/myadmin/`) is not part of this site. `robots.txt` disallows it.

## 5. How it is built

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS 4 · GSAP (ScrollTrigger, SplitText) · Lenis · Motion · React Hook Form + Zod · Resend.

```
content/                 site-data.json (all copy), redirects.json (301 map)
src/
  app/                   one folder per route, plus sitemap, robots, OG images, server actions
  proxy.ts               301s from old .php URLs; real 404s for unknown products
  components/
    intro/               first-visit preloader ("Since 1976")
    nav/                 header, full-screen menu, transition links
    cursor/              custom copper cursor (mouse only)
    motion/              kinetic headings, line reveals, magnetic, count-up, marquee, wire line
    sections/            page sections (home, about timeline, manufacturing story)
    products/            catalogue filters, responsive studio photographs and zoom
    forms/               enquiry/quote and career forms
  lib/
    content.ts           typed access to the content file
    seo.tsx              metadata + Organization/LocalBusiness/Product/Breadcrumb JSON-LD
    spam.ts              honeypot, time trap, per-IP rate limit
    mailer.ts            Resend delivery
```

**Accessibility and motion.** With "reduce motion" turned on, the preloader, smooth scroll, cursor, pinned scenes and menu transitions are switched off or replaced by static versions, and all content stays readable. Touch devices get native scrolling and simpler layouts in place of the pinned and horizontal scenes. The site has a skip link, visible focus styles, a focus-trapped menu (Escape closes it) and labelled form errors.

**Spam protection.** Each form has a hidden honeypot field and rejects submissions made within 3 seconds of loading. It also limits each IP to 5 submissions per 10 minutes. Bots get a silent "success". The rate limit is in memory, so on serverless hosting it applies per instance only; add Upstash or Vercel KV if spam becomes a problem.

**Not used yet.** Sanity, Supabase, Cloudinary and Zustand were installed during setup (`src/lib/sanity`, `src/lib/supabase`, `src/lib/cloudinary.ts`, `src/store`) for a later move to a CMS. The site doesn't import them.

## 6. Decisions taken without client answers

These are the defaults. Each can be changed in the content file.

- Draft content notices are hidden.
- Unconfirmed claims (the award, ISO 9002 / Pakistan Standards badges, "worldwide") are **hidden**.
- **Copper Furnace** stays a raw-material product, as on the old site.
- The **rewritten copy** is shown; the original text is kept next to it.
- **No old images** are used (client instruction).
