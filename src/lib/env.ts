import "server-only";
import { z } from "zod";

// Server-side environment. Every service is optional so the starter runs
// without any keys; features that need a key check for it at call time.
const schema = z.object({
  RESEND_API_KEY: z.string().min(1).optional(),
  CONTACT_FROM_EMAIL: z.string().min(1).optional(),
  CONTACT_TO_EMAIL: z.email().optional(),
  CLOUDINARY_CLOUD_NAME: z.string().min(1).optional(),
  CLOUDINARY_API_KEY: z.string().min(1).optional(),
  CLOUDINARY_API_SECRET: z.string().min(1).optional(),
  SANITY_API_READ_TOKEN: z.string().min(1).optional(),
});

const blankToUndefined = Object.fromEntries(
  Object.entries(process.env).map(([k, v]) => [k, v === "" ? undefined : v]),
);

export const serverEnv = schema.parse(blankToUndefined);
