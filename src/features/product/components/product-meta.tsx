import Link from "next/link";
import { MailIcon, MessageCircleIcon, Share2Icon } from "lucide-react";

const SHARE =
  "inline-flex min-h-10 items-center gap-2 rounded-md bg-brand-azure px-5 font-sans text-sm font-bold text-brand-navy hover:bg-[#6bd2f7]";

/** Category links, tags and share buttons under the buying controls. */
export function ProductMeta({
  name,
  url,
  categories,
  tags,
  showShare,
}: {
  name: string;
  url: string;
  categories: { name: string; slug: string }[];
  tags: string[];
  showShare: boolean;
}) {
  const link = encodeURIComponent(url);
  const text = encodeURIComponent(`${name} ${url}`);

  return (
    <div className="mt-8 grid gap-3 border-t pt-5 text-sm">
      <p>
        Categories{" "}
        {categories.map((c, i) => (
          <span key={c.slug}>
            {i > 0 ? ", " : ""}
            <Link
              href={`/collections/${c.slug}`}
              className="inline-flex min-h-6 items-center text-brand-azure-dark uppercase hover:underline"
            >
              {c.name}
            </Link>
          </span>
        ))}
      </p>
      {tags.length ? <p>Tags {tags.join(", ")}</p> : null}
      <ul className={showShare ? "mt-2 flex flex-wrap gap-3" : "hidden"}>
        <li>
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${link}`}
            target="_blank"
            rel="noopener noreferrer"
            className={SHARE}
          >
            <Share2Icon className="size-4" aria-hidden />
            <span className="sr-only">Share on </span>Facebook
          </a>
        </li>
        <li>
          <a
            href={`https://wa.me/?text=${text}`}
            target="_blank"
            rel="noopener noreferrer"
            className={SHARE}
          >
            <MessageCircleIcon className="size-4" aria-hidden />
            <span className="sr-only">Share on </span>WhatsApp
          </a>
        </li>
        <li>
          <a href={`mailto:?subject=${encodeURIComponent(name)}&body=${text}`} className={SHARE}>
            <MailIcon className="size-4" aria-hidden />
            <span className="sr-only">Share by </span>Email
          </a>
        </li>
      </ul>
    </div>
  );
}
