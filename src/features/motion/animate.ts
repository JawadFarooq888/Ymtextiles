import type { CSSProperties } from "react";

export type Animation = "fade" | "up" | "down" | "left" | "right" | "zoom" | "bounce-left";

/**
 * Attributes for an element that animates in as it scrolls into view.
 * Spread them onto the element: `<li {...animate("up", 200)}>`.
 */
export function animate(animation: Animation, delayMs = 0) {
  return {
    "data-animate": animation,
    style: delayMs ? ({ "--delay": `${delayMs}ms` } as CSSProperties) : undefined,
  };
}
