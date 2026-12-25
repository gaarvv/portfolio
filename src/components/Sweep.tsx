"use client";

import { useEffect } from "react";

/**
 * The page's signature move: the highlighter swipes across the one marked
 * result the first time it scrolls into view. Without JavaScript, or with
 * reduced motion, the highlight is simply drawn.
 */
export function Sweep() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const marks = Array.from(document.querySelectorAll<HTMLElement>("[data-sweep]"));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const mark = entry.target as HTMLElement;
          requestAnimationFrame(() => {
            mark.dataset.sweep = "on";
          });
          observer.unobserve(mark);
        }
      },
      { rootMargin: "0px 0px -15% 0px", threshold: 1 },
    );

    for (const mark of marks) {
      // Already on screen: leave it drawn rather than flash it away.
      if (mark.getBoundingClientRect().top < window.innerHeight) continue;
      mark.dataset.sweep = "armed";
      observer.observe(mark);
    }

    return () => observer.disconnect();
  }, []);

  return null;
}
