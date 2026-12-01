import { getSiteContent } from "@/features/content/get-site-content";
import Link from "next/link";
import { MailIcon, MapPinIcon, MessageCircleIcon } from "lucide-react";
import { helpPageLinks, legalPageLinks, mainPageLinks } from "@/features/layout/links";
import { getPageLinks } from "@/features/content/queries";
import { NewsletterForm } from "@/features/newsletter/newsletter-form";
import { buildWhatsAppUrl } from "@/features/whatsapp/url";
import { getSettings } from "@/lib/settings";
import { CookieSettingsButton } from "@/features/consent/consent-banner";
import { formatPhone } from "@/lib/uk";
import { filledIn } from "@/lib/utils";

const HEADING = "mb-3 font-heading text-xl font-bold text-brand-azure-dark";
const LINK = "inline-flex min-h-8 items-center hover:text-primary hover:underline";

export async function SiteFooter() {
  const [settings, pages, mainLinks, content] = await Promise.all([
    getSettings(),
    getPageLinks(),
    mainPageLinks(),
    getSiteContent(),
  ]);
  const { footer, listing, header } = content;
  const address = filledIn(settings.businessAddress);
  const social = [
    { label: "Instagram", href: settings.instagramUrl },
    { label: "TikTok", href: settings.tiktokUrl },
    { label: "Facebook", href: settings.facebookUrl },
  ].filter((s): s is { label: string; href: string } => !!s.href);

  const quickLinks = [
    { label: header.homeLabel, href: "/" },
    { label: listing.allTitle, href: "/collections/all" },
    settings.menuShowNewIn && { label: listing.newTitle, href: "/collections/new-in" },
    settings.menuShowBestSellers && {
      label: listing.bestTitle,
      href: "/collections/best-sellers",
    },
    settings.menuShowSale && { label: listing.saleTitle, href: "/collections/sale" },
    ...mainLinks,
    ...helpPageLinks(pages),
    ...footer.extraLinks,
  ]
    .filter((l): l is { label: string; href: string } => !!l)
    .filter((l, i, all) => all.findIndex((x) => x.href === l.href) === i);

  return (
    <footer className="mt-20 bg-[linear-gradient(to_bottom,transparent_4rem,var(--brand-mist)_4rem)] px-4 pb-6">
      <div
        data-animate="up"
        className="mx-auto grid max-w-7xl divide-y rounded-xl bg-white shadow-[0_10px_40px_rgb(15_23_42/0.1)] lg:grid-cols-[1.2fr_1.2fr_1.6fr] lg:divide-x lg:divide-y-0"
      >
        <div className="p-6 md:p-10">
          <h2 className={HEADING}>{footer.contactHeading}</h2>
          <ul className="grid gap-1 text-brand-ink">
            <li>
              <a
                href={buildWhatsAppUrl(
                  settings.whatsappNumber,
                  `Hi ${settings.storeName}, I need some help.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className={`${LINK} gap-2`}
              >
                <MessageCircleIcon className="size-4 shrink-0" aria-hidden />
                <span className="sr-only">WhatsApp </span>
                {formatPhone(settings.whatsappNumber)}
              </a>
            </li>
            {settings.contactEmail ? (
              <li>
                <a href={`mailto:${settings.contactEmail}`} className={`${LINK} gap-2 break-all`}>
                  <MailIcon className="size-4 shrink-0" aria-hidden />
                  {settings.contactEmail}
                </a>
              </li>
            ) : null}
            {address ? (
              <li className="flex gap-2 py-1">
                <MapPinIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
                <span className="whitespace-pre-line">{address}</span>
              </li>
            ) : null}
          </ul>
          <p className="mt-4 text-sm">{settings.footerTagline}</p>
          {social.length ? (
            <ul className="mt-3 flex flex-wrap gap-x-4">
              {social.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className={LINK}>
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div className="p-6 md:p-10">
          <h2 className={HEADING}>{footer.linksHeading}</h2>
          <ul className="grid grid-cols-2 gap-x-4 text-brand-ink">
            {quickLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={LINK}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="p-6 md:p-10">
          <h2 className={HEADING}>{footer.newsletterHeading}</h2>
          {footer.newsletterText ? <p className="mb-4 text-sm">{footer.newsletterText}</p> : null}
          <NewsletterForm
            source="footer"
            button={footer.newsletterButton}
            consent={footer.newsletterConsent}
            thanks={footer.newsletterThanks}
          />
        </div>
      </div>
      <div className="mx-auto mt-6 flex max-w-7xl flex-wrap items-center justify-between gap-3 text-sm">
        <p>
          © {new Date().getFullYear()} {settings.storeName}. {footer.bottomNote}
        </p>
        <ul className="flex flex-wrap items-center gap-x-4">
          {legalPageLinks(pages).map((l) => (
            <li key={l.href}>
              <Link href={l.href} className={LINK}>
                {l.label}
              </Link>
            </li>
          ))}
          <li>
            <CookieSettingsButton className={LINK} />
          </li>
        </ul>
      </div>
    </footer>
  );
}
