"use server";

import { deliver } from "@/lib/mailer";
import { isSpam } from "@/lib/spam";
import { loadSite } from "@/lib/content-store";
import {
  applicationSchema,
  CV_MAX_BYTES,
  CV_TYPES,
  enquirySchema,
  type FormResult,
} from "@/lib/validation/forms";

const fields = (form: FormData, keys: string[]) =>
  Object.fromEntries(keys.map((k) => [k, String(form.get(k) ?? "")]));

// Spam gets a fake success so bots learn nothing.
const SILENT_OK: FormResult = { ok: true, delivered: false };

export async function submitEnquiry(form: FormData): Promise<FormResult> {
  const { getProduct } = await loadSite();
  if (await isSpam(form)) return SILENT_OK;
  const parsed = enquirySchema.safeParse(
    fields(form, ["type", "name", "company", "email", "phone", "product", "quantity", "message"]),
  );
  if (!parsed.success) return { ok: false, error: "Please check the highlighted fields." };

  const d = parsed.data;
  const product = d.product ? (getProduct(d.product)?.name ?? d.product) : "General";
  const res = await deliver({
    subject: `${d.type === "quote" ? "Quote request" : "Enquiry"}: ${product} — ${d.name}`,
    replyTo: d.email,
    text: [
      `Type: ${d.type}`,
      `Name: ${d.name}`,
      `Company: ${d.company || "—"}`,
      `Email: ${d.email}`,
      `Phone: ${d.phone || "—"}`,
      `Product: ${product}`,
      `Quantity / size: ${d.quantity || "—"}`,
      "",
      d.message,
    ].join("\n"),
  });
  if (res.error)
    return { ok: false, error: "Your message could not be sent. Please call or email us instead." };
  return { ok: true, delivered: res.delivered };
}

export async function submitApplication(form: FormData): Promise<FormResult> {
  if (await isSpam(form)) return SILENT_OK;
  const parsed = applicationSchema.safeParse(
    fields(form, ["name", "email", "phone", "position", "message"]),
  );
  if (!parsed.success) return { ok: false, error: "Please check the highlighted fields." };

  const cv = form.get("cv");
  if (!(cv instanceof File) || cv.size === 0) return { ok: false, error: "Please attach your CV." };
  if (cv.size > CV_MAX_BYTES) return { ok: false, error: "Your CV must be 5 MB or smaller." };
  if (!CV_TYPES.includes(cv.type))
    return { ok: false, error: "Please upload your CV as PDF or Word." };

  const d = parsed.data;
  const res = await deliver({
    subject: `Job application: ${d.position || "General"} — ${d.name}`,
    replyTo: d.email,
    text: [
      `Name: ${d.name}`,
      `Email: ${d.email}`,
      `Phone: ${d.phone}`,
      `Position: ${d.position || "General application"}`,
      "",
      d.message || "",
    ].join("\n"),
    attachments: [
      {
        filename: cv.name.replace(/[^\w.\- ]/g, "_"),
        content: Buffer.from(await cv.arrayBuffer()),
      },
    ],
  });
  if (res.error)
    return { ok: false, error: "Your application could not be sent. Please email us instead." };
  return { ok: true, delivered: res.delivered };
}
