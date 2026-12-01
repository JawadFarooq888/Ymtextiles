"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon } from "lucide-react";
import { animate } from "@/features/motion/animate";
import { cloudinaryUrl } from "@/lib/image";
import { cn } from "@/lib/utils";

export interface HeroSlide {
  id: string;
  title: string;
  subtitle: string | null;
  image: string | null;
  ctaText: string | null;
  ctaUrl: string | null;
}

const INTERVAL_MS = 5000;

/** Accessible carousel: scroll-snap for swipe, auto-advance with a pause button, respects reduced motion. */
export function HeroCarousel({ slides, eyebrow }: { slides: HeroSlide[]; eyebrow: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const [mounted, setMounted] = useState(false);

  const goTo = useCallback(
    (i: number) => {
      const track = trackRef.current;
      if (!track) return;
      const next = (i + slides.length) % slides.length;
      track.scrollTo({ left: next * track.clientWidth, behavior: "smooth" });
    },
    [slides.length],
  );

  // The zoom starts after the first paint so that there is something to move from.
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    if (!playing || held || slides.length < 2) return;
    const t = setInterval(() => goTo(index + 1), INTERVAL_MS);
    return () => clearInterval(t);
  }, [playing, held, index, goTo, slides.length]);

  function onScroll() {
    const track = trackRef.current;
    if (!track) return;
    setIndex(Math.round(track.scrollLeft / track.clientWidth));
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured"
      className="relative"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
    >
      <div
        ref={trackRef}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto scroll-smooth [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((s, i) => {
          const live = i === index && "anim-load";
          return (
            <div
              key={s.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides.length}`}
              className="relative flex h-[78svh] max-h-[760px] min-h-[540px] w-full shrink-0 snap-start items-center overflow-hidden bg-brand-navy"
            >
              {s.image ? (
                <Image
                  src={cloudinaryUrl(s.image, 1920)}
                  alt=""
                  fill
                  priority={i === 0}
                  sizes="100vw"
                  className={cn("ken-burns object-cover", mounted && i === index && "scale-110")}
                />
              ) : (
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,#0a7fe0,#055cb4_55%,#0b1b33)]" />
              )}
              <div className="absolute inset-0 bg-black/55 md:bg-transparent md:bg-gradient-to-r md:from-black/70 md:via-black/25 md:to-transparent" />
              <div className="relative mx-auto w-full max-w-7xl px-6 pb-16 text-center text-white md:text-left">
                <p
                  {...animate("down")}
                  className={cn(
                    "mb-5 font-sans text-sm font-bold tracking-[0.12em] uppercase",
                    live,
                  )}
                >
                  {eyebrow}
                </p>
                <h2
                  {...animate("up", 150)}
                  className={cn(
                    "mx-auto max-w-[34rem] font-serif text-5xl leading-[1.2] text-white md:mx-0 md:text-6xl",
                    live,
                  )}
                >
                  {s.title}
                </h2>
                {s.subtitle ? (
                  <p
                    {...animate("up", 350)}
                    className={cn(
                      "mx-auto mt-6 max-w-xl font-sans text-base text-white/95 md:mx-0 md:text-lg",
                      live,
                    )}
                  >
                    {s.subtitle}
                  </p>
                ) : null}
                {s.ctaText && s.ctaUrl ? (
                  <div {...animate("up", 550)} className={cn("mt-7", live)}>
                    <Link
                      href={s.ctaUrl}
                      tabIndex={i === index ? 0 : -1}
                      className="btn-accent min-w-52"
                    >
                      {s.ctaText}
                    </Link>
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      {slides.length > 1 ? (
        <div className="absolute inset-x-0 bottom-20 flex items-center justify-center gap-2 md:right-8 md:bottom-28 md:justify-end">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause slideshow" : "Play slideshow"}
            className="flex size-10 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60"
          >
            {playing ? <PauseIcon className="size-4" /> : <PlayIcon className="size-4" />}
          </button>
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            aria-label="Previous slide"
            className="flex size-10 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60"
          >
            <ChevronLeftIcon className="size-5" />
          </button>
          <div className="flex" role="group" aria-label="Choose slide">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-current={i === index ? "true" : undefined}
                aria-label={`Go to slide ${i + 1}: ${s.title}`}
                onClick={() => goTo(i)}
                className="flex h-8 min-w-8 items-center justify-center"
              >
                <span
                  aria-hidden
                  className={cn(
                    "h-2 rounded-full bg-white transition-all",
                    i === index ? "w-6" : "w-2 opacity-60",
                  )}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            aria-label="Next slide"
            className="flex size-10 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60"
          >
            <ChevronRightIcon className="size-5" />
          </button>
        </div>
      ) : null}
    </section>
  );
}
