"use client";

import { Children, useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/** The rail moves as the page scrolls, so it stays off for anyone who asks for less motion. */
const MOTION = "(prefers-reduced-motion: no-preference)";
/** Room a card needs above it, and between it and the progress bar, in CSS pixels. */
const ROOM = { above: 16, below: 8 };

/**
 * The project cards on a rail: the section pins and the cards slide past
 * sideways as the page scrolls, so each one gets the screen in turn, and a bar
 * along the bottom shows how far along it is. On wide screens the words sit
 * beside each demo, on phones under it.
 *
 * It runs only with motion allowed, and only where every card fits the screen
 * whole: this lays the cards out as a rail, checks, and marks the rail
 * `data-on` if they fit, all before the next paint. Elsewhere, and without
 * scripts, the cards stay in a plain grid.
 *
 * Scrolling only moves the cards: where the rail sits and how far they travel
 * are measured when the page's layout changes, not on every frame. Tabbing to
 * a card scrolls the page to where the rail shows it.
 */
export function ProjectRail({ children }: { children: ReactNode }) {
  const rail = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const railEl = rail.current;
    const stageEl = stage.current;
    const trackEl = track.current;
    const progressEl = progress.current;
    const barEl = bar.current;
    if (!railEl || !stageEl || !trackEl || !progressEl || !barEl) return;
    const motion = window.matchMedia(MOTION);

    let on = false;
    let gone = false;
    let frame = 0;
    /**
     * The smallest the screen gets, which a phone's toolbars don't change as
     * the page scrolls. The rail is laid out again only when this or the width changes.
     */
    const screen = document.createElement("div");
    screen.style.cssText = "position:fixed;top:0;width:0;height:100svh;visibility:hidden;pointer-events:none";
    document.body.append(screen);
    let laidOut = { width: 0, height: 0 };
    /** Where the rail starts on the page, how far the page scrolls through it, and how far the cards travel meanwhile. */
    let start = 0;
    let total = 0;
    let travel = 0;

    const measure = () => {
      if (!on) return;
      start = railEl.getBoundingClientRect().top + window.scrollY;
      total = railEl.offsetHeight - stageEl.offsetHeight;
      travel = Math.max(0, trackEl.scrollWidth - stageEl.clientWidth);
    };
    const place = () => {
      frame = 0;
      if (!on) return;
      const done = total > 0 ? Math.min(1, Math.max(0, (window.scrollY - start) / total)) : 0;
      trackEl.style.transform = `translate3d(${(-done * travel).toFixed(1)}px, 0, 0)`;
      barEl.style.transform = `scaleX(${done.toFixed(4)})`;
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(place);
    };

    /** Lays the cards out as a rail, and keeps it only if every one of them fits the screen. */
    const decide = () => {
      on = false;
      if (motion.matches) {
        railEl.setAttribute("data-on", "");
        const top = stageEl.getBoundingClientRect().top;
        const floor = progressEl.getBoundingClientRect().top;
        on = Array.from(trackEl.children).every((card) => {
          const box = card.getBoundingClientRect();
          return box.top >= top + ROOM.above && box.bottom <= floor - ROOM.below;
        });
      }
      if (!on) {
        railEl.removeAttribute("data-on");
        trackEl.style.transform = "";
        barEl.style.transform = "";
      }
      laidOut = { width: window.innerWidth, height: screen.offsetHeight };
      measure();
      place();
    };

    const onResize = () => {
      if (window.innerWidth !== laidOut.width || screen.offsetHeight !== laidOut.height) decide();
      else {
        measure();
        request();
      }
    };
    // Anything above the rail that grows or shrinks moves where it starts.
    const layout = new ResizeObserver(() => {
      measure();
      request();
    });
    // A card reached by keyboard comes into view: scroll the page to where the rail shows it.
    const onFocus = (event: FocusEvent) => {
      if (!on || travel <= 0 || total <= 0) return;
      const card = (event.target as HTMLElement).closest<HTMLElement>(".card");
      if (!card) return;
      const want = Math.min(1, Math.max(0, (card.offsetLeft + card.offsetWidth / 2 - stageEl.clientWidth / 2) / travel));
      window.scrollTo({ top: start + want * total, behavior: "instant" });
    };

    decide();
    // Once the type has loaded, the cards may be a different height.
    document.fonts?.ready.then(() => {
      if (!gone) decide();
    });
    layout.observe(document.body);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", onResize);
    motion.addEventListener("change", decide);
    trackEl.addEventListener("focusin", onFocus);
    return () => {
      gone = true;
      screen.remove();
      cancelAnimationFrame(frame);
      layout.disconnect();
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", onResize);
      motion.removeEventListener("change", decide);
      trackEl.removeEventListener("focusin", onFocus);
    };
  }, []);

  return (
    <div ref={rail} className="rail" style={{ "--count": Children.count(children) } as CSSProperties}>
      <div ref={stage} className="rail__stage">
        <div ref={track} className="rail__track work__grid">
          {children}
        </div>
        <div ref={progress} className="rail__progress" aria-hidden="true">
          <span ref={bar} />
        </div>
      </div>
    </div>
  );
}
