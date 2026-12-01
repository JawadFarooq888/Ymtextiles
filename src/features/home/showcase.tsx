"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon } from "lucide-react";
import { cloudinaryUrl } from "@/lib/image";

export interface ShowcaseItem {
  slug: string;
  name: string;
  image: string;
}

const INTERVAL_MS = 5000;
const BUTTON =
  "flex size-11 items-center justify-center rounded-lg bg-brand-mist text-brand-ink hover:bg-brand-azure";

/**
 * Sliding row of product pictures. Moves on its own, stops while pointed at or
 * focused, has a pause button, and stays still for reduced-motion visitors.
 */
export function Showcase({ items }: { items: ShowcaseItem[] }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);

  const move = useCallback((direction: 1 | -1) => {
    const track = trackRef.current;
    const first = track?.firstElementChild;
    if (!track || !first) return;
    const step = first.getBoundingClientRect().width + 16;
    const end = track.scrollWidth - track.clientWidth;
    let left = track.scrollLeft + direction * step;
    if (direction === 1 && track.scrollLeft >= end - 4) left = 0;
    if (direction === -1 && track.scrollLeft <= 4) left = end;
    track.scrollTo({ left, behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    if (!playing || held) return;
    const timer = setInterval(() => move(1), INTERVAL_MS);
    return () => clearInterval(timer);
  }, [playing, held, move]);

  return (
    <div
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <ul
        ref={trackRef}
        className="flex snap-x snap-mandatory [scrollbar-width:none] gap-4 overflow-x-auto py-2 [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item) => (
          <li
            key={item.slug}
            className="w-[calc(50%-0.5rem)] shrink-0 snap-start md:w-[calc(33.333%-0.7rem)] lg:w-[calc(25%-0.75rem)]"
          >
            <Link href={`/products/${item.slug}`} className="group block rounded-xl">
              <span className="relative block aspect-square overflow-hidden rounded-xl bg-white shadow-sm">
                <Image
                  src={cloudinaryUrl(item.image, 500)}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 270px, 50vw"
                  className="object-contain p-2 transition duration-500 group-hover:scale-110"
                />
              </span>
              <span className="mt-2 line-clamp-1 block text-center text-sm text-brand-ink group-hover:text-primary">
                {item.name}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex justify-center gap-2">
        <button
          type="button"
          onClick={() => move(-1)}
          aria-label="Previous products"
          className={BUTTON}
        >
          <ChevronLeftIcon className="size-5" />
        </button>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? "Pause product slider" : "Play product slider"}
          className={BUTTON}
        >
          {playing ? <PauseIcon className="size-4" /> : <PlayIcon className="size-4" />}
        </button>
        <button type="button" onClick={() => move(1)} aria-label="Next products" className={BUTTON}>
          <ChevronRightIcon className="size-5" />
        </button>
      </div>
    </div>
  );
}
