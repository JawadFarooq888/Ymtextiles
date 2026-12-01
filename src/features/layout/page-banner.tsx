import Image from "next/image";
import { cloudinaryUrl } from "@/lib/image";

/** Rounded picture banner with the page title, used at the top of inner pages. */
export function PageBanner({
  title,
  eyebrow,
  image,
}: {
  title: string;
  eyebrow?: string;
  image?: string | null;
}) {
  return (
    <div
      data-animate="fade"
      className="anim-load relative flex min-h-44 items-center justify-center overflow-hidden rounded-2xl bg-[linear-gradient(110deg,#055cb4,#0b1b33_70%)] px-6 py-10 text-center md:min-h-60"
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
    </div>
  );
}
