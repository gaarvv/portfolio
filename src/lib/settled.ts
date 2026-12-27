/**
 * Runs a callback once the page has finished loading and the browser has a
 * moment to spare, so work that can wait (the 3D scenes, the demo videos)
 * doesn't hold up the first screen. On a slow connection it runs after
 * `latest` milliseconds at most, loaded or not. Returns a function that
 * cancels it.
 */
export function whenSettled(callback: () => void, latest = 3000): () => void {
  let done = false;
  let idle = 0;
  let soon = 0;
  const run = () => {
    if (done) return;
    done = true;
    stop();
    callback();
  };
  const go = () => {
    // Safari has no requestIdleCallback.
    if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(run, { timeout: 800 });
    else soon = window.setTimeout(run, 50);
  };
  const cap = window.setTimeout(run, latest);
  const stop = () => {
    window.removeEventListener("load", go);
    window.clearTimeout(cap);
    window.clearTimeout(soon);
    if (idle) window.cancelIdleCallback(idle);
  };
  if (document.readyState === "complete") go();
  else window.addEventListener("load", go, { once: true });
  return () => {
    done = true;
    stop();
  };
}
