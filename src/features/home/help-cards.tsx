import Link from "next/link";
import { BookOpenIcon, MailIcon, MessagesSquareIcon } from "lucide-react";
import { mainPageLinks } from "@/features/layout/links";
import { animate } from "@/features/motion/animate";
import { buildWhatsAppUrl } from "@/features/whatsapp/url";
import { getSettings } from "@/lib/settings";

/** "Need more help?" cards: WhatsApp, the contact form and the About page. */
export async function HelpCards() {
  const [settings, links] = await Promise.all([getSettings(), mainPageLinks()]);
  const has = (slug: string) => links.some((l) => l.href === `/pages/${slug}`);

  const cards = [
    {
      title: "Customer Service",
      text: "For a quick answer about fit, size or delivery, chat with us on WhatsApp.",
      icon: MessagesSquareIcon,
      href: buildWhatsAppUrl(
        settings.whatsappNumber,
        `Hi ${settings.storeName}, I have a question.`,
      ),
      action: "Chat now",
      external: true,
    },
    has("contact") && {
      title: "Send Message",
      text: "Have a question about your order or a product? Write to us.",
      icon: MailIcon,
      href: "/pages/contact",
      action: "Contact us",
      external: false,
    },
    has("about") && {
      title: "About",
      text: settings.footerTagline,
      icon: BookOpenIcon,
      href: "/pages/about",
      action: "Discover more",
      external: false,
    },
  ].filter((c): c is Exclude<typeof c, false> => c !== false);

  return (
    <section className="mx-auto max-w-7xl px-4 pt-20 text-center" aria-labelledby="more-help">
      <h2 id="more-help" {...animate("down")} className="text-3xl">
        Need more help?
      </h2>
      <p className="mx-auto mt-3 max-w-xl">We are happy to help you find the right item.</p>
      <ul className="mt-8 grid gap-4 md:grid-cols-3">
        {cards.map(({ title, text, icon: Icon, href, action, external }, i) => (
          <li
            key={title}
            {...animate("up", i * 200)}
            className="hover-lift flex flex-col items-center rounded-xl bg-brand-mist p-8"
          >
            <Icon className="size-10 stroke-1 text-brand-azure-dark" aria-hidden />
            <h3 className="mt-4 text-2xl font-bold">{title}</h3>
            <p className="mt-2 mb-5 max-w-xs">{text}</p>
            <Link
              href={href}
              className="btn-accent mt-auto min-h-11"
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {action}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
