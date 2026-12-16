import { baseContent, type SiteContent } from "./content";
import { allowedUploadUrl } from "./media";
import {
  flexibleList,
  fixedField,
  hiddenField,
  labelFor,
  listItemTemplate,
  type EditorValue,
  type FieldPath,
} from "./editor-fields";

type Document = Record<string, EditorValue>;

function validLink(input: string, path: string) {
  if (path === "company.location.map.googleMapsEmbed") {
    const url = new URL(input);
    return url.origin === "https://www.google.com" && url.pathname === "/maps/embed";
  }
  if (input.startsWith("/") && !input.startsWith("//")) return !/[\\\s]/.test(input);
  return new URL(input).protocol === "https:";
}

function validate(input: unknown, template: EditorValue, path: FieldPath = []): EditorValue {
  const name = path.join(".");
  const key = String(path.at(-1));
  // Name the field the way the editor labels it, e.g. "Company › Contact › Emails › Item 2".
  const invalid = () => new Error("Check the value for " + path.map(labelFor).join(" › ") + ".");
  if (fixedField(key) || hiddenField(key, path)) return template;
  if (template === null) return null;

  if (Array.isArray(template)) {
    const flexible = flexibleList(path, template);
    if (
      !Array.isArray(input) ||
      input.length > 80 ||
      (!flexible && input.length !== template.length)
    )
      throw invalid();
    if (
      ["company.contact.emails", "company.location.addressVariants"].includes(name) &&
      !input.length
    )
      throw invalid();
    return input.map((item, index) =>
      validate(item, flexible ? listItemTemplate(path, template) : template[index], [
        ...path,
        index,
      ]),
    );
  }

  if (typeof template === "object") {
    if (!input || typeof input !== "object" || Array.isArray(input)) throw invalid();
    return Object.fromEntries(
      Object.entries(template).map(([field, original]) => [
        field,
        validate((input as Document)[field], original, [...path, field]),
      ]),
    );
  }
  if (typeof input !== typeof template) throw invalid();
  if (typeof input === "number" && !Number.isFinite(input)) throw invalid();
  if (
    typeof input === "number" &&
    ["width", "height"].includes(key) &&
    (input < 0 || input > 20000)
  )
    throw invalid();
  if (typeof input === "string") {
    if (input.length > 12000) throw invalid();
    if (["file", "facebook", "siteUrl", "googleMapsEmbed"].includes(key)) {
      try {
        if (
          !validLink(input, name) ||
          (key === "siteUrl" && new URL(input).origin !== input.replace(/\/$/, ""))
        )
          throw invalid();
      } catch {
        throw invalid();
      }
    }
    // Image slots: an uploaded file of ours, or "" for the standard image.
    if (
      key === "src" &&
      input !== "" &&
      !allowedUploadUrl(input, process.env.NEXT_PUBLIC_SUPABASE_URL)
    )
      throw invalid();
    if (key === "alt" && input.length > 300) throw invalid();
    if (name === "site.settings.whatsapp.number" && !/^\d{8,15}$/.test(input)) throw invalid();
    if (name.startsWith("company.contact.emails.") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input))
      throw invalid();
  }
  return input as EditorValue;
}

export function validateContent(value: unknown) {
  return validate(value, baseContent as unknown as EditorValue) as unknown as SiteContent;
}
