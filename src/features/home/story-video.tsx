"use client";

import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon } from "lucide-react";
import { cloudinaryUrl, cloudinaryVideoUrl } from "@/lib/image";

/**
 * A video that plays by itself, without sound, and repeats while it is on screen.
 * It stops when scrolled away, stays still for people who ask for less motion, and
 * has a pause button.
 */
export function StoryVideo({ src, poster, title }: { src: string; poster: string; title: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const pausedByVisitor = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (!entry.isIntersecting) video.pause();
        else if (!pausedByVisitor.current) void video.play().catch(() => undefined);
      },
      { threshold: 0.35 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  function toggle() {
    const video = ref.current;
    if (!video) return;
    if (video.paused) {
      pausedByVisitor.current = false;
      void video.play().catch(() => undefined);
    } else {
      pausedByVisitor.current = true;
      video.pause();
    }
  }

  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-brand-navy shadow-lg">
      <video
        ref={ref}
        muted
        loop
        playsInline
        disablePictureInPicture
        preload="metadata"
        poster={poster ? cloudinaryUrl(poster, 1600) : undefined}
        aria-label={title}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="size-full object-cover"
      >
        {/* The optimised copy first; the original file if Cloudinary cannot make one. */}
        <source src={cloudinaryVideoUrl(src)} />
        <source src={src} />
      </video>
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause video" : "Play video"}
        className="absolute right-4 bottom-4 flex size-12 items-center justify-center rounded-full bg-brand-navy/80 text-white backdrop-blur transition hover:bg-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        {playing ? (
          <PauseIcon className="size-5" aria-hidden />
        ) : (
          <PlayIcon className="size-5" aria-hidden />
        )}
      </button>
    </div>
  );
}
