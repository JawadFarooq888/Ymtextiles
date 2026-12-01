"use client";

import { useEffect } from "react";

/**
 * Plays the `data-animate` entrance animation when an element scrolls into view.
 *
 * Only elements still below the screen are hidden first, so nothing flickers on
 * load and everything stays visible without JavaScript. Visitors who ask for
 * reduced motion see no animation (the CSS is behind that media query too).
 */
export function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-reveal", "shown");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -40px 0px" },
    );

    const scan = () => {
      const fresh = document.querySelectorAll("[data-animate]:not([data-reveal]):not(.anim-load)");
      for (const element of fresh) {
        if (element.getBoundingClientRect().top < window.innerHeight) continue;
        element.setAttribute("data-reveal", "waiting");
        observer.observe(element);
      }
    };

    // Wait a frame so React has finished taking over the page, then follow later changes
    // (moving between pages, filtering a list).
    const frame = requestAnimationFrame(scan);
    const changes = new MutationObserver(scan);
    changes.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(frame);
      changes.disconnect();
      observer.disconnect();
      for (const element of document.querySelectorAll('[data-reveal="waiting"]')) {
        element.removeAttribute("data-reveal");
      }
    };
  }, []);

  return null;
}
