import type Lenis from "lenis";

/**
 * The page's smooth scroll, shared: Motion creates it, and anything that
 * needs to scroll the page or stop it (the menu) goes through here. Without
 * it (reduced motion, or before it loads), the browser's own scroll does the
 * same jobs.
 */
let lenis: Lenis | null = null;

export function setLenis(instance: Lenis | null): void {
  lenis = instance;
}

/** Scrolls to an element or the top, smoothly where motion is allowed. */
export function scrollToTarget(target: HTMLElement | "top"): void {
  if (lenis) {
    lenis.scrollTo(target === "top" ? 0 : target, { duration: 1.2 });
    return;
  }
  const smooth = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
  if (target === "top") window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
  else target.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
}

/** Holds the page still while the menu is open, and lets it go again. */
export function holdScroll(hold: boolean): void {
  if (lenis) {
    if (hold) lenis.stop();
    else lenis.start();
    return;
  }
  document.documentElement.style.overflow = hold ? "hidden" : "";
}
