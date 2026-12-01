import Image from "next/image";
import { animate } from "@/features/motion/animate";
import { cloudinaryUrl } from "@/lib/image";
import { cn } from "@/lib/utils";

/**
 * Rounded banner with the page title, used at the top of inner pages. It shows either
 * one background picture, or up to three product photos beside the title.
 */
export function PageBanner({
  title,
  eyebrow,
  image,
  pictures = [],
}: {
  title: string;
  eyebrow?: string;
  image?: string | null;
  pictures?: string[];
}) {
  const cards = pictures.length > 0;
  return (
    <div
      data-animate="fade"
      className={cn(
        "anim-load relative flex min-h-44 items-center justify-center overflow-hidden rounded-2xl bg-[linear-gradient(110deg,#055cb4,#0b1b33_70%)] px-6 py-10 text-center md:min-h-60",
        cards && "flex-col gap-6 py-6 md:flex-row md:justify-between md:px-12 md:text-left",
      )}
    >
      {image ? (
        <>
          <Image
            src={cloudinaryUrl(image, 1600)}
            alt=""
            fill
            priority
            sizes="(min-width: 1280px) 1248px, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-brand-navy/70" />
        </>
      ) : null}
      <div className="anim-load relative" data-animate="up">
        {eyebrow ? <p className="mb-2 text-white">{eyebrow}</p> : null}
        <h1 className="font-serif text-4xl text-white md:text-5xl">{title}</h1>
      </div>
      {cards ? (
        <ul aria-hidden className="flex w-full justify-center gap-3 md:w-auto md:gap-4">
          {pictures.map((url, i) => (
            <li
              key={url}
              {...animate("up", i * 150)}
              className="anim-load w-1/3 max-w-28 rounded-xl bg-white p-2 shadow-lg md:w-40 md:max-w-none"
            >
              <div className="relative aspect-[3/4]">
                <Image
                  src={cloudinaryUrl(url, 500)}
                  alt=""
                  fill
                  priority
                  sizes="(min-width: 768px) 160px, 30vw"
                  className="object-contain"
                />
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
