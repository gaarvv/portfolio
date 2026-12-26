"use client";

import { Fragment, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent } from "react";
import { enquiryHref, hero, site } from "@/content";
import { createField, type Field, type Point } from "@/lib/field";
import { MONOGRAM, type Glyph } from "@/lib/glyphs";
import { isStill, setStill, watchStill } from "@/lib/motion";

/** The monogram without its particles, for browsers that can’t run WebGL. */
function PlainSymbol({ glyph }: { glyph: Glyph }) {
  const [x0, y0, x1, y1] = glyph.bounds;
  return (
    <svg className="hero__symbol" viewBox={`${x0} ${-y1} ${x1 - x0} ${y1 - y0}`} focusable="false">
      <path d={glyph.path} transform="scale(1 -1)" />
    </svg>
  );
}

/**
 * The first screen: who Garv is, and a way to the work. The G is a cloud of
 * light in 3D (see lib/field) that turns with the pointer. A click scatters
 * it into an orb, and the next click brings the G back.
 */
export function Hero() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const scene = useRef<Field | null>(null);

  /** True when WebGL isn’t available, so the symbol is shown as plain type. */
  const [plain, setPlain] = useState(false);
  /** True once the scene is running, which is when there is motion to pause. */
  const [live, setLive] = useState(false);
  const still = useSyncExternalStore(watchStill, isStill, () => false);

  useEffect(() => {
    const nodes = [section.current, canvas.current, copy.current, art.current] as const;
    if (!nodes.every(Boolean)) return;
    const [stageEl, canvasEl, copyEl, artEl] = nodes as unknown as [
      HTMLElement,
      HTMLCanvasElement,
      HTMLElement,
      HTMLElement,
    ];

    const styles = getComputedStyle(stageEl);
    const ink = (token: string) => styles.getPropertyValue(token).trim();
    const drawing = createField(canvasEl, {
      inks: { ground: ink("--black"), low: ink("--light-1"), mid: ink("--light-2"), high: ink("--light-3") },
      still: isStill(),
      exposure: 1,
      shape: MONOGRAM,
      onLost: () => setPlain(true),
    });
    const measure = () => {
      if (!drawing) return;
      const stage = stageEl.getBoundingClientRect();
      const text = copyEl.getBoundingClientRect();
      const box = artEl.getBoundingClientRect();
      const wide = box.left >= text.right - 1;
      const far = 1e4;
      // The G is about as wide as it is tall.
      const symbolHeight = Math.min(box.height * 0.86, box.width * 0.9);
      drawing.setLayout({
        width: stage.width,
        height: stage.height,
        symbol: {
          x: box.left - stage.left + box.width / 2,
          y: box.top - stage.top + box.height / 2,
          height: symbolHeight,
        },
        calm: [
          wide
            ? { left: -far, top: -far, right: text.right - stage.left, bottom: far }
            : { left: -far, top: text.top - stage.top, right: far, bottom: far },
        ],
        taper: wide ? Math.min(420, stage.width * 0.24) : 36,
        // The land starts behind the symbol, so the symbol floats above it.
        horizon: wide ? 0.5 : (box.bottom - stage.top) / stage.height - 0.12,
      });
    };

    scene.current = drawing;
    const resize = new ResizeObserver(measure);
    if (drawing) {
      resize.observe(stageEl);
      resize.observe(copyEl);
    }
    // Reported from a callback, because the server can't know it.
    const report = requestAnimationFrame(() => {
      setPlain(!drawing);
      setLive(Boolean(drawing));
    });
    const stopWatching = watchStill((value) => drawing?.setStill(value));

    return () => {
      cancelAnimationFrame(report);
      stopWatching();
      resize.disconnect();
      drawing?.destroy();
      scene.current = null;
    };
  }, []);

  // Touch screens have no pointer to tilt the light with, so scrolling does it.
  useEffect(() => {
    if (!window.matchMedia("(pointer: coarse)").matches) return;
    const onScroll = () => scene.current?.tilt(window.scrollY / window.innerHeight);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toStage = (x: number, y: number): Point => {
    const box = section.current?.getBoundingClientRect();
    return { x: x - (box?.left ?? 0), y: y - (box?.top ?? 0) };
  };

  const follow = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "mouse") scene.current?.point(toStage(event.clientX, event.clientY));
  };

  return (
    <section
      ref={section}
      id="top"
      className="hero"
      data-plain={plain || undefined}
      onPointerMove={follow}
      onPointerLeave={() => scene.current?.point(null)}
      aria-labelledby="hero-title"
    >
      <canvas ref={canvas} className="hero__field" aria-hidden="true" />

      <header className="header">
        <a className="header__name" href="#top">
          {site.name}
        </a>
        <nav className="header__nav" aria-label="Sections">
          <a href="#work">Work</a>
          <a href="#about">About</a>
        </nav>
        {live ? (
          // Stops every 3D scene on the page, and is remembered.
          <button type="button" className="motion" onClick={() => setStill(!still)}>
            <svg className="motion__icon" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
              <path d={still ? "M3 1.5v9l7.5-4.5z" : "M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z"} />
            </svg>
            <span className="motion__label">{still ? "Play motion" : "Pause motion"}</span>
          </button>
        ) : null}
        <a className="button button--small header__cta" href={enquiryHref}>
          Email me
        </a>
      </header>

      {/* Decoration: a click on it scatters the G into an orb, or brings it back. */}
      <div ref={art} className="hero__art" data-live={live || undefined} aria-hidden="true" onClick={() => scene.current?.morph()}>
        <PlainSymbol glyph={MONOGRAM} />
      </div>

      <div ref={copy} className="hero__copy">
        <h1 id="hero-title">
          {/* Word by word, so each can settle in on its own (see .word in the CSS). */}
          {hero.title.split(" ").map((word, i, words) => (
            <Fragment key={i}>
              <span className="word" style={{ "--i": i } as CSSProperties}>
                {word}
              </span>
              {i < words.length - 1 ? " " : null}
            </Fragment>
          ))}
        </h1>
        <p className="hero__lead">{hero.lead}</p>
        <p className="hero__actions">
          <a className="button button--solid" href="#work">
            {hero.cta}
          </a>
          <a className="button" href={site.links[0].href}>
            {site.links[0].label}
          </a>
        </p>
      </div>
    </section>
  );
}
