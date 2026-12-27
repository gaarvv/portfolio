/**
 * Whether the page's motion (the project demos) is paused. One setting for
 * the whole page, so one control stops everything at once, and it is
 * remembered for the next visit. Until someone chooses, it follows the system's
 * reduced-motion setting.
 */
const KEY = "motion";
const listeners = new Set<(still: boolean) => void>();
/** The choice made on this page, which holds even where storage is blocked. */
let choice: boolean | null = null;

export function isStill(): boolean {
  if (typeof window === "undefined") return false;
  if (choice !== null) return choice;
  let saved: string | null = null;
  try {
    saved = window.localStorage.getItem(KEY);
  } catch {
    // Storage can be blocked. Then nothing was saved, and the system decides.
  }
  if (saved === "still") return true;
  if (saved === "moving") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function setStill(still: boolean): void {
  choice = still;
  try {
    window.localStorage.setItem(KEY, still ? "still" : "moving");
  } catch {
    // See above: the choice still holds until the page closes.
  }
  listeners.forEach((listener) => listener(still));
}

/** Calls back whenever the setting changes, and returns a function that stops it. */
export function watchStill(listener: (still: boolean) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
