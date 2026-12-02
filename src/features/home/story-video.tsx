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
    <div>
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
      </div>
      {/* Under the picture, so it never covers the words inside the video. */}
      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={toggle}
          className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-brand-ink transition hover:bg-brand-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {playing ? (
            <PauseIcon className="size-4" aria-hidden />
          ) : (
            <PlayIcon className="size-4" aria-hidden />
          )}
          {playing ? "Pause video" : "Play video"}
        </button>
      </div>
    </div>
  );
}
