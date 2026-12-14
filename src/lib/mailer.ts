import "server-only";
import { Resend } from "resend";
import { serverEnv } from "@/lib/env";

type Mail = {
  subject: string;
  text: string;
  replyTo?: string;
  attachments?: { filename: string; content: Buffer }[];
};

/**
 * Single delivery point for every form. Uses Resend when RESEND_API_KEY,
 * CONTACT_FROM_EMAIL and CONTACT_TO_EMAIL are set; otherwise the submission
 * is accepted but not sent (delivered: false). To use another backend (SMTP,
 * a CRM, a database), change only this function.
 */
export async function deliver(mail: Mail): Promise<{ delivered: boolean; error?: string }> {
  const { RESEND_API_KEY, CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL } = serverEnv;
  if (!RESEND_API_KEY || !CONTACT_FROM_EMAIL || !CONTACT_TO_EMAIL) {
    return { delivered: false };
  }
  const { error } = await new Resend(RESEND_API_KEY).emails.send({
    from: CONTACT_FROM_EMAIL,
    to: CONTACT_TO_EMAIL,
    replyTo: mail.replyTo,
    subject: mail.subject,
    text: mail.text,
    attachments: mail.attachments,
  });
  return error ? { delivered: false, error: error.message } : { delivered: true };
}
