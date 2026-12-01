import Image from "next/image";
import Link from "next/link";
import type { SiteContent } from "@/features/content/site-content";
import { animate } from "@/features/motion/animate";
import { cloudinaryUrl } from "@/lib/image";
import { cn } from "@/lib/utils";

const NUMBERS = [1, 2, 3, 4, 5] as const;

/** Picture-and-text rows on the About page, swapping sides. Edited in Admin → Website content. */
export function AboutSections({ content }: { content: SiteContent["aboutPage"] }) {
  const sections = NUMBERS.map((n) => ({
    heading: content[`section${n}Heading`],
    text: content[`section${n}Text`],
    images: [content[`section${n}Image1`], content[`section${n}Image2`]].filter(Boolean),
  })).filter((s) => s.heading);
  if (!content.show || !sections.length) return null;

  return (
    <div className="mt-16 grid gap-16 md:gap-24">
      {sections.map((section, i) => {
        const flipped = i % 2 === 1;
        return (
          <section
            key={`${i}-${section.heading}`}
            aria-labelledby={`about-section-${i}`}
            className={cn(
              "grid items-center gap-8 md:gap-12",
              section.images.length && "md:grid-cols-2",
            )}
          >
            {section.images.length ? (
              <div
                {...animate(flipped ? "right" : "left")}
                className={cn("grid gap-4", flipped && "md:order-2")}
              >
                {section.images.map((url, j) => (
                  <figure
                    key={`${j}-${url}`}
                    className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-brand-mist shadow-md"
                  >
                    <Image
                      src={cloudinaryUrl(url, 1000)}
                      alt={`${section.heading}, photo ${j + 1}`}
                      fill
                      sizes="(min-width: 1152px) 540px, (min-width: 768px) 48vw, 100vw"
                      className="object-cover"
                    />
                    {content.photoLabel ? (
                      <figcaption className="absolute top-0 left-0 rounded-br-2xl border-b-4 border-brand-azure bg-brand-navy/85 px-5 py-2.5 font-serif text-lg tracking-widest text-white uppercase md:text-xl">
                        {content.photoLabel}
                      </figcaption>
                    ) : null}
                  </figure>
                ))}
              </div>
            ) : null}
            <div
              {...animate(flipped ? "left" : "right")}
              className={cn(!section.images.length && "mx-auto max-w-2xl text-center")}
            >
              <h2 id={`about-section-${i}`} className="text-3xl md:text-4xl">
                {section.heading}
              </h2>
              {section.text ? <p className="mt-4 leading-relaxed">{section.text}</p> : null}
              {content.button ? (
                <Link href={content.buttonLink} className="btn-accent mt-6 min-h-11">
                  {content.button}
                </Link>
              ) : null}
            </div>
          </section>
        );
      })}
      {content.note ? (
        <p className="text-center text-xs text-muted-foreground">{content.note}</p>
      ) : null}
    </div>
  );
}
