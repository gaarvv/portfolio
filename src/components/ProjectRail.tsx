"use client";

import { Children, useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/** Where the rail runs: screens wide and tall enough to show a whole card, with motion allowed. Keep in step with the CSS. */
const RAIL =
  "(min-width: 64rem) and (min-height: 42rem) and (prefers-reduced-motion: no-preference), " +
  "(min-width: 80rem) and (min-height: 37.5rem) and (prefers-reduced-motion: no-preference)";

/**
 * The project cards on a rail. On screens wide and tall enough to show a
 * whole card, with motion allowed, the section pins and the cards slide past
 * sideways as the page scrolls, so each one gets the whole screen in turn, and
 * a bar along the bottom shows how far along it is. Elsewhere, and without
 * scripts, the cards stay in a plain grid.
 *
 * Tabbing to a card scrolls the page to where the rail shows it.
 */
export function ProjectRail({ children }: { children: ReactNode }) {
  const rail = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const railEl = rail.current;
    const stageEl = stage.current;
    const trackEl = track.current;
    if (!railEl || !stageEl || !trackEl) return;
    const wide = window.matchMedia(RAIL);
    let frame = 0;

    /** How far through the rail the page has scrolled, 0 to 1, and how far the cards have to travel. */
    const measure = () => {
      const total = railEl.offsetHeight - stageEl.offsetHeight;
      const travel = Math.max(0, trackEl.scrollWidth - stageEl.clientWidth);
      const progress = total > 0 ? Math.min(1, Math.max(0, -railEl.getBoundingClientRect().top / total)) : 0;
      return { total, travel, progress };
    };
    const place = () => {
      frame = 0;
      if (!wide.matches) {
        trackEl.style.transform = "";
        return;
      }
      const { travel, progress } = measure();
      trackEl.style.transform = `translate3d(${(-progress * travel).toFixed(1)}px, 0, 0)`;
      bar.current?.style.setProperty("transform", `scaleX(${progress.toFixed(4)})`);
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(place);
    };
    // A card reached by keyboard comes into view: scroll the page to where the rail shows it.
    const onFocus = (event: FocusEvent) => {
      if (!wide.matches) return;
      const card = (event.target as HTMLElement).closest<HTMLElement>(".card");
      if (!card) return;
      const { total, travel } = measure();
      if (travel <= 0 || total <= 0) return;
      const want = Math.min(1, Math.max(0, (card.offsetLeft + card.offsetWidth / 2 - stageEl.clientWidth / 2) / travel));
      const top = railEl.getBoundingClientRect().top + window.scrollY + want * total;
      window.scrollTo({ top, behavior: "instant" });
    };

    place();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    wide.addEventListener("change", request);
    trackEl.addEventListener("focusin", onFocus);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      wide.removeEventListener("change", request);
      trackEl.removeEventListener("focusin", onFocus);
    };
  }, []);

  return (
    <div ref={rail} className="rail" style={{ "--count": Children.count(children) } as CSSProperties}>
      <div ref={stage} className="rail__stage">
        <div ref={track} className="rail__track work__grid">
          {children}
        </div>
        <div className="rail__progress" aria-hidden="true">
          <span ref={bar} />
        </div>
      </div>
    </div>
  );
}
