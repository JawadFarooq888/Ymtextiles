import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon,
  BabyIcon,
  MessageCircleIcon,
  PlaneIcon,
  RulerIcon,
  ShirtIcon,
  StoreIcon,
  TagIcon,
} from "lucide-react";
import type { NavCategory } from "@/features/catalog/types";
import type { FacetOptions } from "@/features/catalog/filters";
import { cloudinaryUrl } from "@/lib/image";

const WHY_ICONS = [PlaneIcon, StoreIcon, RulerIcon, MessageCircleIcon];
const CARD_ICONS = [ShirtIcon, TagIcon, BabyIcon];

const NAVY_FILL = "bg-[linear-gradient(120deg,#055cb4,#0b1b33_75%)]";

/** Three cards that overlap the bottom of the hero banner. */
export function CategoryCards({
  categories,
  overlap,
}: {
  categories: NavCategory[];
  overlap: boolean;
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
            className="flex flex-col items-center rounded-xl bg-brand-mist p-7 text-center shadow-lg"
          >
            <Icon className="size-12 stroke-1 text-[#243b7a]" aria-hidden />
            <h2 className="mt-4 text-2xl">{c.name}</h2>
            <p className="mt-2 text-sm">
              {c.description ?? "Every fit and wash, in your waist and length."}
            </p>
            <Link
              href={`/collections/${c.slug}`}
              className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm text-brand-ink hover:text-primary"
            >
              <ArrowRightIcon className="size-4" aria-hidden /> Discover more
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
  storeName,
  tagline,
  image,
  highlight,
  aboutHref,
}: {
  storeName: string;
  tagline: string;
  image: string | null;
  highlight: { title: string; text: string } | undefined;
  aboutHref: string;
}) {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-20 md:grid-cols-2">
      <div>
        <p className="eyebrow">{storeName}</p>
        <h2 className="mt-3 font-serif text-4xl leading-tight md:text-5xl">
          Your fit, your wash, your exact size.
        </h2>
        <p className="mt-5 max-w-md">
          {tagline} Choose your fit, wash, waist and length, then order online or on WhatsApp.
        </p>
        <Link href={aboutHref} className="btn-accent mt-7">
          Discover more
        </Link>
      </div>
      <div className="relative pb-16 md:pl-6">
        <div className={`relative aspect-[4/3] overflow-hidden rounded-xl ${NAVY_FILL}`}>
          {image ? (
            <Image
              src={cloudinaryUrl(image, 900)}
              alt=""
              fill
              sizes="(min-width: 768px) 45vw, 100vw"
              className="object-cover"
            />
          ) : null}
        </div>
        {highlight ? (
          <div className="absolute bottom-0 left-4 max-w-64 rounded-xl bg-white p-5 text-center shadow-xl md:left-0">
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
export function CategoryTiles({ categories }: { categories: NavCategory[] }) {
  if (!categories.length) return null;
  return (
    <section className="mx-auto max-w-6xl px-4 pt-20 text-center" aria-labelledby="our-categories">
      <h2 id="our-categories" className="mb-8 text-3xl md:text-4xl">
        Our Categories
      </h2>
      <ul className="flex flex-wrap justify-center gap-4">
        {categories.slice(0, 10).map((c) => (
          <li key={c.id} className="w-[calc(50%-0.5rem)] sm:w-48 lg:w-52">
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
        className={`relative flex min-h-80 items-center justify-center overflow-hidden rounded-xl px-6 py-14 text-center ${NAVY_FILL}`}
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
            <div className="absolute inset-0 bg-brand-navy/75" />
          </>
        ) : null}
        <div className="relative max-w-xl text-white">
          {eyebrow ? (
            <p className="mb-3 font-sans text-xs font-bold tracking-[0.12em] uppercase">
              {eyebrow}
            </p>
          ) : null}
          <h2 className="font-serif text-3xl text-white md:text-4xl">{title}</h2>
          <p className="mt-3">{text}</p>
          <Link href={href} className="btn-accent mt-6">
            {action}
          </Link>
        </div>
      </div>
    </section>
  );
}

export function WhyUs({
  storeName,
  points,
}: {
  storeName: string;
  points: { title: string; text: string }[];
}) {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-20 text-center" aria-labelledby="why-us">
      <p className="eyebrow">Why choose us</p>
      <h2 id="why-us" className="mt-2 text-3xl md:text-4xl">
        Why {storeName}
      </h2>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {points.map(({ title, text }, i) => {
          const Icon = WHY_ICONS[i] ?? MessageCircleIcon;
          return (
            <li key={title} className="rounded-xl bg-brand-mist p-6">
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

/** A product picture with four numbered notes around it, built from what is in the catalogue. */
export function ChooseGuide({ facets, image }: { facets: FacetOptions; image: string | null }) {
  const range = (values: number[]) =>
    values.length > 1 ? `${Math.min(...values)} to ${Math.max(...values)}` : `${values[0] ?? ""}`;
  const list = (values: string[]) => values.join(", ");

  const notes = [
    {
      title: "Choose your fit",
      text: facets.fits.length
        ? `Shop by fit: ${list(facets.fits)}.`
        : "Pick the shape you like to wear.",
    },
    {
      title: "Choose your wash",
      text: facets.colours.length
        ? `Available washes: ${list(facets.colours.map((c) => c.name))}.`
        : "Pick the shade of denim you prefer.",
    },
    {
      title: "Waist and length",
      text:
        facets.waists.length && facets.lengths.length
          ? `Waist ${range(facets.waists)} and length ${range(facets.lengths)} inches, chosen separately.`
          : "Choose your waist and length separately.",
    },
    {
      title: "Check the size chart",
      text: "Measurements in inches and centimetres help you order the right pair.",
    },
  ];

  const note = (i: number) => (
    <li className="rounded-xl bg-white p-5 shadow-sm">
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
          <p className="eyebrow">How to choose</p>
          <h2 id="choose-guide" className="mt-2 text-3xl md:text-4xl">
            Jeans That Fit You
          </h2>
          <p className="mx-auto mt-3 max-w-2xl">
            Four quick steps to a pair that is right for you.
          </p>
        </div>
        <div className="mt-10 grid items-center gap-6 lg:grid-cols-[1fr_1.1fr_1fr]">
          <ol className="grid gap-6">
            {note(0)}
            {note(1)}
          </ol>
          <div
            className={`relative order-first mx-auto aspect-[3/4] w-full max-w-xs overflow-hidden rounded-xl lg:order-none ${NAVY_FILL}`}
          >
            {image ? (
              <Image
                src={cloudinaryUrl(image, 700)}
                alt=""
                fill
                sizes="320px"
                className="object-cover"
              />
            ) : null}
          </div>
          <ol className="grid gap-6" start={3}>
            {note(2)}
            {note(3)}
          </ol>
        </div>
        <div className="mt-8 text-center">
          <Link href="/pages/size-guide" className="btn-accent">
            Open the size guide
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Wash colour tiles that open the shop filtered to that wash. */
export function WashTiles({ colours }: { colours: FacetOptions["colours"] }) {
  return (
    <ul className="grid grid-cols-2 gap-3">
      {colours.slice(0, 6).map((c) => (
        <li key={c.id}>
          <Link
            href={`/collections/all?colour=${c.id}`}
            className="group relative flex aspect-[3/2] items-end overflow-hidden rounded-xl p-3 shadow-sm"
            style={{ backgroundColor: c.hex }}
          >
            <span className="rounded-lg bg-white px-3 py-1 text-sm text-brand-ink group-hover:text-primary">
              {c.name}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
