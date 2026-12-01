import type { SiteContent } from "@/features/content/site-content";
import type { Settings } from "@prisma/client";
import { MailIcon, MapPinIcon, MessageCircleIcon } from "lucide-react";
import { ContactForm } from "@/features/contact/contact-form";
import { MapPanel } from "@/features/contact/map-panel";
import { buildWhatsAppUrl } from "@/features/whatsapp/url";
import { animate } from "@/features/motion/animate";
import { formatPhone } from "@/lib/uk";
import { filledIn } from "@/lib/utils";

/** Contact page: how to reach the shop (and a map) beside the message form. */
export function ContactSection({
  settings,
  text,
}: {
  settings: Settings;
  text: SiteContent["contact"];
}) {
  const address = filledIn(settings.businessAddress);
  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div {...animate("left")} className="flex flex-col gap-5">
        <ul className="grid gap-3 text-brand-ink">
          <li>
            <a
              href={buildWhatsAppUrl(
                settings.whatsappNumber,
                `Hi ${settings.storeName}, I have a question.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-3 hover:text-primary"
            >
              <MessageCircleIcon className="size-5 text-primary" aria-hidden />
              Chat on WhatsApp: {formatPhone(settings.whatsappNumber)}
            </a>
          </li>
          {settings.contactEmail ? (
            <li>
              <a
                href={`mailto:${settings.contactEmail}`}
                className="inline-flex min-h-11 items-center gap-3 break-all hover:text-primary"
              >
                <MailIcon className="size-5 shrink-0 text-primary" aria-hidden />
                {settings.contactEmail}
              </a>
            </li>
          ) : null}
          {address ? (
            <li className="flex items-start gap-3">
              <MapPinIcon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
              <span className="whitespace-pre-line">{address}</span>
            </li>
          ) : null}
        </ul>
        {address ? (
          <MapPanel
            address={address}
            storeName={settings.storeName}
            button={text.mapButton}
            note={text.mapNote}
          />
        ) : null}
      </div>
      <section {...animate("right")} aria-labelledby="send-message">
        <h2 id="send-message" className="mb-4 text-center text-2xl text-brand-azure-dark">
          {text.formHeading}
        </h2>
        <ContactForm button={text.sendButton} thanks={text.thanks} privacyNote={text.privacyNote} />
      </section>
    </div>
  );
}
