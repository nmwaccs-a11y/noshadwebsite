# Content Audit: noshadgroup.com.pk

**Scraped:** 2026-12-13 · **Source:** https://noshadgroup.com.pk/ · **Content file:** [`content/site-data.json`](content/site-data.json)

I collected the pages with plain HTTP requests and checked image loading in a real browser on the live site. I did not access the admin area (`/myadmin/`) or anything behind a login.

---

## 1. Pages scraped

| Old URL                                                     | Status  | What it contains                                                                                                                |
| ----------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `/index.php`                                                | 200     | 6 hero slides, About teaser (cut off mid-sentence), 4 feature badges, 6 featured products, quality banner, affiliations, footer |
| `/profile.php`                                              | 200     | Company profile: 4 paragraphs                                                                                                   |
| `/ceo.php`                                                  | 200     | CEO message: tagline, 7 paragraphs, signature, portrait                                                                         |
| `/our_team.php`                                             | 200     | 9 team members (names and roles)                                                                                                |
| `/products.php?id=MQ==&cat=Mg==`                            | 200     | Products: Copper Bus Bar, Copper Enamelled Wire, Copper Strip (page 1)                                                          |
| `/products.php?page=Mg==&cat=Mg==`                          | 200     | Products page 2: Copper Wire                                                                                                    |
| `/products.php?MQ==&cat=MQ==`                               | 200     | Raw Material: Copper Furnace, Copper Ingot                                                                                      |
| `/products.php?page=Mg==&cat=MQ==`                          | 200     | Empty (page 2 link with no products)                                                                                            |
| `/products.php`                                             | 200     | Empty listing (linked from the footer)                                                                                          |
| `/detail.php?id=MQ==` … `Ng==`                              | 200     | 6 product detail pages. **All descriptions are test text.**                                                                     |
| `/detail.php?id=Nw==`                                       | 200     | Empty template                                                                                                                  |
| `/services.php`                                             | 200     | Intro, 6 offerings, 2 closing paragraphs                                                                                        |
| `/career.php`                                               | 200     | "Jobs Listing" heading with **no jobs**                                                                                         |
| `/contacts.php`                                             | 200     | Contact form (name, phone, email, message), 2 phone numbers, 2 emails, address, Google Map                                      |
| `/team.php`                                                 | 200     | Fragment only (affiliations block); breadcrumb on Our Team links here                                                           |
| `/contact.php`, `/index_1.html`, `/property_details_1.html` | **404** | Broken internal links on the live site                                                                                          |
| `/robots.txt`, `/sitemap.xml`                               | **404** | Neither exists                                                                                                                  |

## 2. Assets

### Image policy for the new site: no images from the old site

At the client's request, **the new site uses no images from the old site**. Images were only reviewed during the audit and none were copied into the project. In their place:

- **3D copper models rendered in the browser** (the hero coil, and one model per product on its page), drawn in code. On product pages they are labelled "Illustration".
- **Line drawings** (SVG) for product cards, the product hover preview, services and the manufacturing story.
- **Typographic monograms** for the CEO and team members instead of portraits.
- A **new wordmark** (coil mark + "NOSHAD GROUP · EST. 1976") drawn in SVG. It is a stand-in, not the official logo.

When the client supplies real photography it can be added (see items 23 and 27 below).

### What the old site had (for reference only, not used)

- Logos (`logo.png` 170×105, `short_icon.png` 100×100): too small for print or retina screens; a vector logo is needed.
- 6 product photos at 800×600, 2 hero banners at 915×400, a CEO portrait at 400×600 and two affiliation logos (Pakistan Standards; ISO 9002 / SGS). All are too small for a modern full-screen site.
- Generic stock or template images (laptop "office", skyscrapers, padlock, handshake, theme icons) that are not the company's own.

### Broken on the live site (404)

- **All 9 team photos**: `noshad sb pictures (2).jpg` and 8 × `WhatsApp Image 2024-07-0x … .jpeg`
- **4 of the 6 hero slide images**: `copper-capillary-tube.jpg`, `6mm-enameled-copper-wire.jpg`, `1_tc2di0crg2Eq_NWzwTw1zg.png`, `copper-ingots-500x500-1.webp`
- **2 of the 4 affiliation logos**: `200px-BIR_logo_long_RGB_transparent_lowres.png`, `logo21.jpg`

## 3. NEEDS CLIENT INPUT

None of these is filled in with made-up content. The new site will show a clearly labelled placeholder until real content arrives.

### Placeholder or broken content on the old site

1. **Product descriptions:** all 6 detail pages contain test text ("test", "This is testing product…", "&lt;p&gt;Testing&lt;/p&gt;"). We need a real description, specs, grades, sizes, standards and applications for each product.
2. **Prices:** "Rs. Call Us" appears where the price should be. It will be replaced with a "Request a quote" button (no prices shown).
3. **Opening Hours:** the footer heading has no hours under it. We need the hours.
4. **Social links:** Twitter points to `www.twitter.com` and a third icon points to `www.abc.com`. We need the real profiles, or they will be removed. (Facebook `facebook.com/noshadmetal` is kept.)
5. **Careers:** "Jobs Listing" is empty. We need current openings, or confirmation that the page should only take general applications.
6. **Home feature badges:** "24/7 Emergency Available", "Expert and Professional", "Satisfaction Guarantee" and "Free Inspection" are theme filler text. They are dropped unless the client confirms they are true.
7. **"Great Deals."** under "Quality Is Our First Priority" is template text and is dropped.
8. **"10 Years Of Experience!"** on the Contact page contradicts the 1976 founding date. Dropped.
9. **"40 years of professional manufacturing history":** 1976 to 2026 is 50 years. The new copy says "since 1976". Please confirm the wording you prefer.
10. **Profile page** is titled "Message" and its breadcrumb points to the CEO page (a copy-paste error). Fixed in the new site.
11. **Email links** use `#` or `mailto.` instead of real `mailto:` links. Fixed.
12. **Login link** to `/myadmin/admin/` is shown publicly in the header. It is removed from the public site.

### Claims that need confirmation before they appear on the new site

13. **Award:** _'awarded "re-contact and trustworthy enterprise" by the Administration for Industry and Commerce and Financial Department'_. These are not Pakistani government bodies, and the wording reads like text from another company's website. It is kept in the content file but **not shown** until confirmed.
14. **"full variety of encashment… contact with foreign customers":** the meaning is unclear. Not shown until clarified.
15. **CEO message:** _"enjoyable, eco-friendly, and people-oriented living spaces"_ does not fit a copper manufacturer. That clause is held back; the rest of the message is kept.
16. **"businesses worldwide trust…":** which export markets, if any? Held back until confirmed.
17. **Certifications:** the old site displays a Pakistan Standards logo and an **ISO 9002 / SGS** logo. ISO 9002 was withdrawn in 2003. We need current certificate numbers and scopes (e.g. ISO 9001, PSQCA licence) before any badge is displayed.
18. **Missing affiliation logos:** one filename suggests BIR (Bureau of International Recycling). Please confirm membership. The other (`logo21.jpg`) is unknown.

### Content gaps (the new structure needs these)

19. **Manufacturing process:** the old site has no description of the process. We need the steps (e.g. melting, casting, drawing, enameling, testing), plus photos or video of the real factory.
20. **In-house laboratory:** we know only that "All materials produced regularly checked in our laboratory". We need the tests performed, equipment, standards and photos.
21. **Copper Rods:** listed on Services but not in the catalogue. Do you want a product page for them?
22. **Copper Furnace:** listed as a "Raw Material" product. Is it something you sell, or a facility that belongs on the Manufacturing page?
23. **Team photos:** all 9 are missing on the old site (see section 2). The new site shows initials until new, consistent portraits arrive.
24. **CEO name:** "Noshad Ahmed" (team page) vs "Haji Noshad Ahmed, President & CEO" (CEO page). Which should we use?
25. **WhatsApp:** which number, if any?
26. **Address:** two versions exist ("Main Sheikhupura Rd, Mian Sansi" and "Main Sheikhupura Road Near Meezan Bank"). Please confirm the full postal address, including postcode.
27. **New photography and logo:** an official vector logo, real factory photos or video (≥ 2400px wide) and product photos (≥ 1600px). Until then the site uses the 3D illustrations and line drawings described in section 2.
28. **Timeline milestones:** only 1976 and 1995 are known. Any other dates (new plant, product launches, exports, certifications) would fill out the About timeline.
29. **Company registration details** for the Organization structured data (NTN, registration number). Optional.

## 4. Numbers allowed in count-up animations

Only these come from the scraped content: **1976** (founded), **1995** (incorporated), **6** product lines (4 products + 2 raw materials), **10** application industries (counted from the profile's list). No other statistics will be used.
