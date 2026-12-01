import Link from "next/link";
import { BookOpenIcon, MailIcon, MessagesSquareIcon } from "lucide-react";
import { getSiteContent } from "@/features/content/get-site-content";
import { onlyVisible } from "@/features/layout/links";
import { animate } from "@/features/motion/animate";
import { buildWhatsAppUrl } from "@/features/whatsapp/url";
import { getSettings } from "@/lib/settings";

const ICONS = [MessagesSquareIcon, MailIcon, BookOpenIcon];

/** "Need more help?" cards, edited in Admin → Website content. */
export async function HelpCards() {
  const [settings, content] = await Promise.all([getSettings(), getSiteContent()]);
  const { show, heading, text, cards } = content.help;
  const visible = await onlyVisible(cards);
  if (!show || !visible.length) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 pt-20 text-center" aria-labelledby="more-help">
      <h2 id="more-help" {...animate("down")} className="text-3xl">
        {heading}
      </h2>
      {text ? <p className="mx-auto mt-3 max-w-xl">{text}</p> : null}
      <ul className="mt-8 flex flex-wrap justify-center gap-4">
        {visible.map((card, i) => {
          const Icon = ICONS[i % ICONS.length]!;
          const chat = card.href === "whatsapp";
          const href = chat
            ? buildWhatsAppUrl(settings.whatsappNumber, content.messages.whatsappQuestion)
            : card.href;
          const external = chat || href.startsWith("https://");
          return (
            <li
              key={`${i}-${card.title}`}
              {...animate("up", (i % 3) * 200)}
              className="hover-lift flex w-full flex-col items-center rounded-xl bg-brand-mist p-8 md:w-[calc(33.333%-0.7rem)]"
            >
              <Icon className="size-10 stroke-1 text-brand-azure-dark" aria-hidden />
              <h3 className="mt-4 text-2xl font-bold">{card.title}</h3>
              <p className="mt-2 mb-5 max-w-xs">{card.text}</p>
              <Link
                href={href}
                className="btn-accent mt-auto min-h-11"
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {card.button}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
