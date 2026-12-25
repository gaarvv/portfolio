"use client";

import { useEffect } from "react";
import { site } from "@/content";
import { sceneState } from "@/lib/scene-state";

/** The fill animation's length, counted from the first paint (see .intro__liquid). */
const FILL_MS = 1500;
/** Never hold the page longer than this waiting for fonts. */
const MAX_MS = 2600;

/**
 * The first visit opens on a counter while yellow liquid fills the screen,
 * then the liquid drains upward and the name rises out from under it.
 *
 * The animation itself is CSS and starts at first paint. It only shows when
 * an inline script in the layout has set `is-loading` on <html>, which it does
 * once per browser session, never with reduced motion, and with its own
 * time-out, so a failed script can't leave the page covered. This component
 * only decides when to lift it: after the fill, once the fonts are ready.
 */
export function Intro() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("is-loading")) return;

    let cancelled = false;
    let leaveTimer = 0;
    let cleanupTimer = 0;

    const leave = () => {
      if (cancelled || !root.classList.contains("is-loading")) return;
      root.classList.add("intro-leaving");
      root.classList.remove("is-loading");
      sceneState.lenis?.start();
      try {
        sessionStorage.setItem("intro-seen", "1");
      } catch {
        // Private modes can refuse storage; the intro just plays again next time.
      }
      cleanupTimer = window.setTimeout(() => root.classList.remove("intro-leaving"), 1200);
    };

    const cap = new Promise((resolve) => window.setTimeout(resolve, Math.max(0, MAX_MS - performance.now())));
    Promise.race([document.fonts?.ready ?? Promise.resolve(), cap]).then(() => {
      if (cancelled) return;
      leaveTimer = window.setTimeout(leave, Math.max(0, FILL_MS - performance.now()));
    });

    return () => {
      cancelled = true;
      window.clearTimeout(leaveTimer);
      window.clearTimeout(cleanupTimer);
    };
  }, []);

  return (
    <div className="intro" aria-hidden="true">
      <div className="intro__liquid" />
      <p className="intro__count" />
      <p className="intro__name">{site.name}</p>
    </div>
  );
}
