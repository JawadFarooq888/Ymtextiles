"use server";

import { createElement } from "react";
import { ContactEmail } from "@/emails/contact-email";
import { contactSchema } from "@/features/contact/schema";
import { buildWhatsAppUrl } from "@/features/whatsapp/url";
import { sendEmail } from "@/lib/email";
import { checkRateLimit } from "@/lib/rate-limit";
import { getSettings } from "@/lib/settings";

export type ContactState =
  | {
      ok?: boolean;
      error?: string;
      /** Offered when the email could not be sent, so the message is never lost. */
      whatsappUrl?: string;
      /** What the visitor typed, to refill the form. */
      values?: { name: string; email: string; message: string };
    }
  | undefined;

export async function sendContactAction(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const text = (key: string) => String(formData.get(key) ?? "");
  const values = { name: text("name"), email: text("email"), message: text("message") };

  // Hidden field that people never see; only bots fill it in. Pretend it worked.
  if (text("company")) return { ok: true };

  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check your details", values };
  }
  if (!(await checkRateLimit("contact", 3, "10 m"))) {
    return { error: "Too many messages from this connection. Please try again later.", values };
  }

  const settings = await getSettings();
  const to = settings.contactEmail || process.env.ADMIN_ALERT_EMAIL;
  const sent = to
    ? await sendEmail({
        to,
        subject: `Website message from ${parsed.data.name}`,
        replyTo: parsed.data.email,
        react: createElement(ContactEmail, parsed.data),
      })
    : false;

  if (sent) return { ok: true };
  return {
    error: "We couldn't send your message by email. Please send it on WhatsApp instead.",
    whatsappUrl: buildWhatsAppUrl(
      settings.whatsappNumber,
      `Hi ${settings.storeName}, I'm ${parsed.data.name}.\n\n${parsed.data.message}`,
    ),
    values,
  };
}
