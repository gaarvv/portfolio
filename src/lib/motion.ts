/**
 * The system's setting for less motion, which the page follows: then
 * nothing moves by itself, and no demo plays until it is pointed at.
 */
const LESS = "(prefers-reduced-motion: reduce)";

export function prefersLessMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia(LESS).matches;
}

/** Calls back whenever the setting changes, and returns a function that stops it. */
export function watchLessMotion(listener: () => void): () => void {
  const query = window.matchMedia(LESS);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}
