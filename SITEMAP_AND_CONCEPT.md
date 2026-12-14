# Sitemap and Art Direction: Noshad Group

## Sitemap

```
/                                Home: a cinematic brand story
│   intro (skippable) → 3D copper hero → "Since 1976" scroll story → product reel
│   → quality and laboratory teaser → facts (1976 · 1995 · 6 · 10) → affiliations → footer scene
│
├── /about                       Our Story
│   ├── interactive horizontal timeline: 1976 → 1995 → today (draggable)
│   ├── what our copper powers (the 10 application industries, kinetic list)
│   └── "institution, not individuals": values
├── /about/ceo-message           CEO Message: Haji Noshad Ahmed, President & CEO
├── /about/team                  Leadership: 9 members (photo placeholders until supplied)
│
├── /products                    Catalogue, filterable: All · Products · Raw Materials
│   ├── /products/copper-bus-bar
│   ├── /products/enameled-copper-wire
│   ├── /products/copper-strip
│   ├── /products/copper-wire
│   ├── /products/copper-ingot
│   └── /products/copper-furnace       ← may move to /manufacturing (audit item 22)
│       each page: 3D or scroll-rotated view · summary · specs table (placeholder) ·
│       applications · "Request a quote" (pre-fills the contact form with the product)
│
├── /manufacturing               Manufacturing and Quality
│   ├── pinned scroll story: raw copper → furnace → ingot → drawing → enameling → testing
│   │   (step wording is a labelled placeholder until the client supplies the real process)
│   └── in-house laboratory: "quality first"
│
├── /services                    Services: 6 offerings + standard or custom specifications
├── /careers                     Careers: openings (empty state today) + application form with CV upload
├── /contact                     Enquiry or quote form · map · address · phones · emails · WhatsApp
│
└── utility: /privacy · 404 · /sitemap.xml · /robots.txt · Open Graph images for each page
```

**What changed from the old site and why**

- I split About into a story, the CEO message and the team. Each gets its own URL, so the old `profile.php`, `ceo.php` and `our_team.php` links redirect one to one.
- Products and Raw Material become one filterable catalogue (`?category=`), with clean URLs for each product.
- I added a **Manufacturing and Quality** page. Industrial buyers and engineers look for process and testing evidence first. The laboratory is currently mentioned only in a single sentence.
- Every product page and the header have a "Request a quote" call to action, replacing "Rs. Call Us".
- Old URLs map to new ones in [`content/redirects.json`](content/redirects.json) as 301 redirects.

## Art direction: "Drawn from Fire"

Noshad's whole story fits in one sentence: since 1976, they have taken raw copper through fire and drawn it into the wire that powers motors, transformers and the electrical products people use every day. The site works the same way. It starts in the furnace and ends with the finished conductor, and **one continuous copper wire** runs through every page. In the hero it is a coil reacting to the cursor. On scroll it is drawn out into a line that threads between sections. On the timeline it is the track you drag along. In the footer it runs back into the furnace glow.

**Palette.** Furnace black (`#0D0A08`) is the canvas. Copper is a material, not a flat colour: a moving gradient from deep oxide (`#7A3B1E`) through bright drawn copper (`#D9874E`) to a hot highlight (`#FFC9A0`). The only cool colour is **verdigris** (`#5E9C8A`), the green patina copper takes on with age. It marks heritage moments (1976, 1995) and the laboratory. Body text is warm ash (`#EDE4D8`) on black, which passes WCAG AA comfortably.

**Type.** A sharp, high-contrast serif for big editorial headlines, the voice of a 50-year-old family institution. A clean grotesk for reading. A monospaced face for specs, gauges and lab readouts, like stamped labels on a cable reel. Headlines reveal line by line, as if pulled from a die.

**Motion grammar.** Everything moves like metal: heavy, smooth and with inertia, never bouncy.

- **Intro:** a molten bead travels along a thin line and spells out "Since 1976". It lasts under 2 seconds, can be skipped with a click or any key, and is shown only on the first visit.
- **Hero:** a WebGL copper coil (a real tube-geometry spiral with a physically based copper material and moving heat-shimmer highlights). The cursor bends and heats the strands nearest to it, and scrolling unwinds the coil into the straight line that leads into the page. Phones get a lighter coil with fewer segments and no post-processing. With reduced motion, it becomes a still render.
- **Page transitions:** a molten-copper wipe (glowing edge, then dark) through the View Transitions API, so there's never a white flash.
- **Cursor:** a small copper ring that shows labels like "View", "Drag" and "Quote", and heats up over interactive items. Desktop only.
- **Kinetic moment:** a marquee of the 10 industries the copper powers ("Motors · Transformers · Welding · Compressors…") that speeds up and skews as you scroll.
- **Count-ups:** only 1976, 1995, 6 and 10. These are the only real figures on the old site.
- **Footer scene:** the wire returns to the furnace. A huge "NOSHAD" wordmark glows from below, with the contact details and the quote button sitting in that light like the last frame of a film.

## Technology choice

**Next.js 16 (App Router) + TypeScript + Tailwind CSS 4**, already installed in this project. It gives static generation for every page (fast, good for SEO), built-in image optimisation (AVIF/WebP at responsive sizes), metadata and Open Graph per route, `sitemap.ts`/`robots.ts`, server actions for the forms, and config-based 301 redirects.

- **GSAP + ScrollTrigger + SplitText:** pinned scenes, scrubbed storytelling, line reveals. SplitText is now free with GSAP.
- **Lenis:** inertia scrolling, synced with the GSAP ticker.
- **React Three Fiber + Drei (Three.js):** the copper coil, and product views that rotate as you scroll. These load lazily and never block the first paint.
- **Motion:** menu, cursor, form and button micro-interactions.
- **View Transitions API** (with a fallback for Firefox): seamless page changes.
- **Content:** `content/site-data.json` for now, so editing a product is a JSON change. Sanity is already installed if the client prefers a visual CMS.
- **Forms:** Zod validation on the client and the server, a honeypot field and a time-trap for spam (Cloudflare Turnstile can be switched on with a key), and email delivery through Resend once you add a key.
