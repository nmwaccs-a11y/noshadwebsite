import { studioDescriptions } from "./media";

/** Site paths the editor groups with each public page. */
export const editorSections = [
  {
    label: "Home",
    href: "/",
    groups: [
      ["media", "home"],
      ["site", "home"],
      ["facts", "items"],
      ["site", "intro"],
    ],
  },
  {
    label: "Our Story",
    href: "/about",
    groups: [
      ["media", "pages", "about"],
      ["site", "about"],
      ["pages", "profile"],
      ["affiliations"],
      ["company", "productApplications"],
    ],
  },
  {
    label: "CEO Message",
    href: "/about/ceo-message",
    groups: [
      ["media", "pages", "ceo"],
      ["media", "ceoPortrait"],
      ["site", "ceo"],
      ["pages", "ceoMessage"],
    ],
  },
  {
    label: "Our Team",
    href: "/about/team",
    groups: [
      ["media", "pages", "team"],
      ["site", "team"],
      ["pages", "team"],
    ],
  },
  {
    label: "Products",
    href: "/products",
    groups: [
      ["media", "pages", "products"],
      ["site", "products"],
      ["productCategories"],
      ["products"],
    ],
  },
  {
    label: "Manufacturing",
    href: "/manufacturing",
    groups: [
      ["media", "pages", "manufacturing"],
      ["media", "steps"],
      ["site", "manufacturing"],
      ["quality"],
    ],
  },
  {
    label: "Services",
    href: "/services",
    groups: [
      ["media", "pages", "services"],
      ["site", "services"],
      ["pages", "services"],
    ],
  },
  {
    label: "Careers",
    href: "/careers",
    groups: [
      ["media", "pages", "careers"],
      ["site", "careers"],
      ["pages", "careers"],
    ],
  },
  {
    label: "Contact",
    href: "/contact",
    groups: [
      ["media", "pages", "contact"],
      ["site", "contact"],
      ["company", "contact"],
      ["company", "location"],
    ],
  },
  {
    label: "Photo library",
    href: "/",
    note: "These photographs appear on several pages. Replacing or removing one here changes it everywhere it is used, unless a page has its own image set.",
    groups: [["media", "library"]],
  },
  {
    label: "Shared settings",
    href: "/",
    groups: [
      ["media", "logo"],
      ["company"],
      ["site", "settings"],
      ["site", "nav"],
      ["site", "navSecondary"],
      ["site", "footer"],
      ["legal"],
      ["site", "notFound"],
    ],
  },
];

export type EditorValue =
  null | string | number | boolean | EditorValue[] | { [key: string]: EditorValue };
export type FieldPath = (number | string)[];

/** Notes and archive fields the editor never shows. Image slots are never hidden. */
export function hiddenField(key: string, path: FieldPath = []) {
  if (path[0] === "media" && !key.startsWith("_")) return false;
  return (
    key.startsWith("_") ||
    [
      "oldUrl",
      "source",
      "basis",
      "originalPhoto",
      "photoStatus",
      "note",
      "pageTitleOriginal",
      "pageTitleNote",
      "portraitNote",
      "price",
      "descriptionStatus",
      "oldFormFields",
      "oldTagline",
      "portrait",
      "image",
    ].includes(key)
  );
}

export function fixedField(key: string) {
  return ["slug", "href", "key", "category", "productSlug"].includes(key);
}

export function flexibleList(path: FieldPath, items: EditorValue[]) {
  if (["pages.team.members", "site.about.timeline", "pages.careers.jobs"].includes(path.join(".")))
    return true;
  return items.length > 0 && items.every((item) => typeof item === "string");
}

export function listItemTemplate(path: FieldPath, items: EditorValue[]): EditorValue {
  if (path.join(".") === "pages.careers.jobs")
    return { title: "", location: "", type: "", description: "" };
  return items[0];
}

export function getField(value: EditorValue, path: FieldPath): EditorValue {
  return path.reduce<EditorValue>((item, key) => (item as Record<string, EditorValue>)[key], value);
}

const pathLabels: Record<string, string> = {
  "media.home": "Home page images",
  "media.home.story": "Our story section — main photo",
  "media.home.storyDetail": "Our story section — small photo",
  "media.home.quality": "Quality section photo",
  "media.pages.about": "Top image",
  "media.pages.team": "Top image",
  "media.pages.ceo": "Top image",
  "media.pages.products": "Top image",
  "media.pages.manufacturing": "Top image",
  "media.pages.services": "Top image",
  "media.pages.careers": "Top image",
  "media.pages.contact": "Top image",
  "media.ceoPortrait": "CEO portrait",
  "media.steps": "Process step images",
  "media.library": "Photo library",
  "media.logo": "Logo (header)",
};

/** Label for a field, with friendlier names for the image slots. */
export function labelForPath(path: FieldPath) {
  const exact = pathLabels[path.join(".")];
  if (exact) return exact;
  const key = path.at(-1)!;
  if (path[0] === "media" && path[1] === "library" && typeof key === "string")
    return studioDescriptions[key] ?? labelFor(key);
  return labelFor(key);
}

export function labelFor(key: string | number) {
  if (typeof key === "number") return "Item " + (key + 1);
  const label = key.replace(/([a-z])([A-Z])/g, "$1 $2");
  return label.charAt(0).toUpperCase() + label.slice(1);
}
