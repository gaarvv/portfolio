import type Lenis from "lenis";

/**
 * What the scroll engine, the intro and the WebGL scene share. Plain mutable
 * values, read once per frame, so nothing here causes a React render.
 */
export const sceneState = {
  /** Which formation to show: whole numbers are sections, fractions are in between. */
  stage: 0,
  /** Pointer position, -1 to 1 from the top left. */
  pointerX: 0,
  pointerY: 0,
  /** Smoothed scroll speed in pixels per frame; negative when scrolling up. */
  velocity: 0,
  lenis: null as Lenis | null,
};

/** True while the intro covers the page. The class is set by an inline script in the layout. */
export const introRunning = () => document.documentElement.classList.contains("is-loading");
