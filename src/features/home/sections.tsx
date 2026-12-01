import Image from "next/image";
import Link from "next/link";
import {
  ActivityIcon,
  ArrowRightIcon,
  LayersIcon,
  MessageCircleIcon,
  PlaneIcon,
  RulerIcon,
  ShirtIcon,
  StoreIcon,
} from "lucide-react";
import type { NavCategory } from "@/features/catalog/types";
import { fillPlaceholders, type SiteContent } from "@/features/content/site-content";
import type { FacetOptions } from "@/features/catalog/filters";
import { animate } from "@/features/motion/animate";
import { cloudinaryUrl } from "@/lib/image";

const WHY_ICONS = [PlaneIcon, StoreIcon, RulerIcon, MessageCircleIcon];
const CARD_ICONS = [ShirtIcon, ActivityIcon, LayersIcon];

const NAVY_FILL = "bg-[linear-gradient(120deg,#055cb4,#0b1b33_75%)]";

/** Three cards that overlap the bottom of the hero banner. */
export function CategoryCards({
  categories,
  overlap,
  fallbackText,
  linkLabel,
}: {
  categories: NavCategory[];
  overlap: boolean;
  fallbackText: string;
  linkLabel: string;
}) {
  if (!categories.length) return null;
  return (
    <ul
      className={`relative z-10 mx-auto grid max-w-6xl gap-4 px-4 md:grid-cols-3 lg:gap-6 ${
        overlap ? "-mt-14 md:-mt-20" : "pt-12"
      }`}
    >
      {categories.slice(0, 3).map((c, i) => {
        const Icon = CARD_ICONS[i] ?? ShirtIcon;
        return (
          <li
            key={c.id}
            {...animate("up", i * 200)}
            className="hover-lift flex flex-col items-center rounded-xl bg-brand-mist p-7 text-center shadow-lg"
          >
            <Icon className="size-12 stroke-1 text-[#243b7a]" aria-hidden />
            <h2 className="mt-4 text-2xl">{c.name}</h2>
            <p className="mt-2 text-sm">{c.description ?? fallbackText}</p>
            <Link
              href={`/collections/${c.slug}`}
              className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm text-brand-ink hover:text-primary"
            >
              <ArrowRightIcon className="size-4" aria-hidden /> {linkLabel}
              <span className="sr-only"> in {c.name}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Short introduction beside a picture with a floating card. */
export function Intro({
  text,
  image,
  highlight,
}: {
  text: SiteContent["homeIntro"];
  image: string | null;
  highlight: { title: string; text: string } | undefined;
}) {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-20 md:grid-cols-2">
      <div {...animate("bounce-left")}>
        {text.eyebrow ? <p className="eyebrow">{text.eyebrow}</p> : null}
        <h2 className="mt-3 font-serif text-4xl leading-tight md:text-5xl">{text.heading}</h2>
        {text.text ? <p className="mt-5 max-w-md">{text.text}</p> : null}
        {text.button ? (
          <Link href={text.buttonLink} className="btn-accent mt-7">
            {text.button}
          </Link>
        ) : null}
      </div>
      <div {...animate("right")} className="relative pb-16 md:pl-6">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-white shadow-lg">
          {image ? (
            <Image
              src={cloudinaryUrl(image, 900)}
              alt=""
              fill
              sizes="(min-width: 768px) 45vw, 100vw"
              className="object-contain p-4"
            />
          ) : null}
        </div>
        {highlight ? (
          <div
            {...animate("up", 400)}
            className="absolute bottom-0 left-4 max-w-64 rounded-xl bg-white p-5 text-center shadow-xl md:left-0"
          >
            <StoreIcon className="mx-auto size-8 stroke-1 text-[#243b7a]" aria-hidden />
            <p className="mt-2 font-heading text-xl text-brand-ink">{highlight.title}</p>
            <p className="mt-1 text-sm">{highlight.text}</p>
          </div>
        ) : null}
      </div>
    </section>
  );
}

/** Picture tiles with the category name across the middle. */
export function CategoryTiles({
  categories,
  heading,
}: {
  categories: NavCategory[];
  heading: string;
}) {
  if (!categories.length) return null;
  return (
    <section className="mx-auto max-w-6xl px-4 pt-20 text-center" aria-labelledby="our-categories">
      <h2 id="our-categories" {...animate("down")} className="mb-8 text-3xl md:text-4xl">
        {heading}
      </h2>
      <ul className="flex flex-wrap justify-center gap-4">
        {categories.map((c, i) => (
          <li
            key={c.id}
            {...animate("zoom", (i % 5) * 100)}
            className="w-[calc(50%-0.5rem)] sm:w-48 lg:w-52"
          >
            <Link href={`/collections/${c.slug}`} className="group block rounded-xl">
              <div className={`relative aspect-square overflow-hidden rounded-xl ${NAVY_FILL}`}>
                {c.image ? (
                  <Image
                    src={cloudinaryUrl(c.image, 500)}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 208px, 50vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : null}
                <span className="absolute inset-0 flex items-center justify-center bg-black/45 px-2 text-lg font-bold tracking-wide text-white uppercase transition group-hover:bg-black/60">
                  {c.name}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Wide picture with a short message in the middle. */
export function ImageBand({
  eyebrow,
  title,
  text,
  image,
  href,
  action,
}: {
  eyebrow?: string;
  title: string;
  text: string;
  image: string | null;
  href: string;
  action: string;
}) {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-20">
      <div
        {...animate("fade")}
        className={`relative flex min-h-80 items-center justify-center overflow-hidden rounded-xl px-6 py-14 text-center md:justify-start md:px-12 md:text-left ${NAVY_FILL}`}
      >
        {image ? (
          <>
            <Image
              src={cloudinaryUrl(image, 1600)}
              alt=""
              fill
              sizes="(min-width: 1152px) 1120px, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-brand-navy/80 md:bg-transparent md:bg-gradient-to-r md:from-brand-navy md:via-brand-navy/70 md:to-transparent" />
          </>
        ) : null}
        <div {...animate("up", 200)} className="relative max-w-md text-white">
          {eyebrow ? (
            <p className="mb-3 font-sans text-xs font-bold tracking-[0.12em] uppercase">
              {eyebrow}
            </p>
          ) : null}
          <h2 className="font-serif text-3xl text-white md:text-4xl">{title}</h2>
          {text ? <p className="mt-3">{text}</p> : null}
          <Link href={href} className="btn-accent mt-6">
            {action}
          </Link>
        </div>
      </div>
    </section>
  );
}

export function WhyUs({
  eyebrow,
  heading,
  points,
}: {
  eyebrow: string;
  heading: string;
  points: { title: string; text: string }[];
}) {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-20 text-center" aria-labelledby="why-us">
      {eyebrow ? (
        <p {...animate("fade")} className="eyebrow">
          {eyebrow}
        </p>
      ) : null}
      <h2 id="why-us" className="mt-2 text-3xl md:text-4xl">
        {heading}
      </h2>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {points.map(({ title, text }, i) => {
          const Icon = WHY_ICONS[i] ?? MessageCircleIcon;
          return (
            <li
              key={title}
              {...animate("up", i * 200)}
              className="hover-lift rounded-xl bg-brand-mist p-6"
            >
              <Icon className="mx-auto size-10 stroke-1 text-brand-azure-dark" aria-hidden />
              <h3 className="mt-4 text-xl font-bold">{title}</h3>
              <p className="mt-1 text-sm">{text}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** A product picture with four numbered notes around it. */
export function ChooseGuide({
  text,
  categories,
  facets,
  image,
}: {
  text: SiteContent["homeWhy"];
  categories: NavCategory[];
  facets: FacetOptions;
  image: string | null;
}) {
  // Facts from the catalogue that the step texts can mention.
  const words = {
    categories: categories.map((c) => c.name).join(", "),
    colourCount: String(facets.colours.length),
    sizes: facets.otherSizes.map((s) => s.label).join(", "),
  };
  const notes = fillPlaceholders(
    [
      { title: text.step1Title, text: text.step1Text },
      { title: text.step2Title, text: text.step2Text },
      { title: text.step3Title, text: text.step3Text },
      { title: text.step4Title, text: text.step4Text },
    ],
    words,
  );

  const note = (i: number) => (
    <li
      {...animate(i < 2 ? "left" : "right", (i % 2) * 200)}
      className="hover-lift rounded-xl bg-white p-5 shadow-sm"
    >
      <h3 className="text-xl font-bold">
        {String(i + 1).padStart(2, "0")}. {notes[i].title}
      </h3>
      <p className="mt-2 text-sm">{notes[i].text}</p>
    </li>
  );

  return (
    <section className="mx-auto max-w-6xl px-4 pt-20" aria-labelledby="choose-guide">
      <div className="rounded-xl bg-brand-mist px-4 py-12 md:px-10">
        <div className="text-center">
          {text.eyebrow ? <p className="eyebrow">{text.eyebrow}</p> : null}
          <h2 id="choose-guide" className="mt-2 text-3xl md:text-4xl">
            {text.heading}
          </h2>
          {text.intro ? <p className="mx-auto mt-3 max-w-2xl">{text.intro}</p> : null}
        </div>
        <div className="mt-10 grid items-center gap-6 lg:grid-cols-[1fr_1.1fr_1fr]">
          <ol className="grid gap-6">
            {note(0)}
            {note(1)}
          </ol>
          <div
            {...animate("zoom")}
            className="relative order-first mx-auto aspect-[3/4] w-full max-w-xs overflow-hidden rounded-xl bg-white shadow-sm lg:order-none"
          >
            {image ? (
              <Image
                src={cloudinaryUrl(image, 700)}
                alt=""
                fill
                sizes="320px"
                className="object-contain p-3"
              />
            ) : null}
          </div>
          <ol className="grid gap-6" start={3}>
            {note(2)}
            {note(3)}
          </ol>
        </div>
        {text.button ? (
          <div className="mt-8 text-center">
            <Link href={text.buttonLink} className="btn-accent">
              {text.button}
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
