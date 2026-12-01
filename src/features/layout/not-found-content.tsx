import { getSiteContent } from "@/features/content/get-site-content";
import Link from "next/link";
import { buildWhatsAppUrl } from "@/features/whatsapp/url";
import { getSettings } from "@/lib/settings";

export async function NotFoundContent() {
  const [settings, content] = await Promise.all([getSettings(), getSiteContent()]);
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-xs tracking-[0.3em] text-brand-azure-dark uppercase">Page not found</p>
      <h1 className="mt-3 text-4xl font-semibold md:text-5xl">{content.messages.notFoundTitle}</h1>
      <p className="mt-4">{content.messages.notFoundText}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-12 items-center rounded-lg bg-primary px-8 text-sm font-medium text-primary-foreground"
        >
          Back to the shop
        </Link>
        <a
          href={buildWhatsAppUrl(
            settings.whatsappNumber,
            `Hi ${settings.storeName}, I couldn't find a page on your website.`,
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center rounded-lg border border-primary px-8 text-sm font-medium text-primary"
        >
          Ask us on WhatsApp
        </a>
      </div>
    </div>
  );
}
