import { z } from "zod";

// Shared by the client forms (React Hook Form) and the server actions.

const phone = z
  .string()
  .trim()
  .regex(/^[+\d][\d\s()-]{6,19}$/, "Enter a valid phone number");

export const enquirySchema = z.object({
  type: z.enum(["quote", "enquiry"]),
  name: z.string().trim().min(2, "Please tell us your name").max(120),
  company: z.string().trim().max(160).optional().or(z.literal("")),
  email: z.email("Enter a valid email address"),
  phone: phone.optional().or(z.literal("")),
  product: z.string().max(80).optional().or(z.literal("")),
  quantity: z.string().trim().max(120).optional().or(z.literal("")),
  message: z.string().trim().min(10, "A few more words, please (10+ characters)").max(4000),
});
export type EnquiryInput = z.infer<typeof enquirySchema>;

export const applicationSchema = z.object({
  name: z.string().trim().min(2, "Please tell us your name").max(120),
  email: z.email("Enter a valid email address"),
  phone,
  position: z.string().trim().max(160).optional().or(z.literal("")),
  message: z.string().trim().max(4000).optional().or(z.literal("")),
});
export type ApplicationInput = z.infer<typeof applicationSchema>;

export const CV_MAX_BYTES = 5 * 1024 * 1024;
export const CV_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export type FormResult = { ok: true; delivered: boolean } | { ok: false; error: string };
