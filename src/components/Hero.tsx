"use client";

import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { enquiryHref, hero, site } from "@/content";
import { createMetal, type Metal, type Point } from "@/lib/metal";
import { ONE, RUPEE } from "@/lib/glyphs";
import { createPayout } from "@/lib/payout";

const BATCH = 200;
/** Requests in a batch come back at random moments within this many milliseconds. */
const BATCH_SPREAD = 900;

type Slot = "waiting" | "refused" | "paid";

const plural = (n: number, word: string) => `${n.toLocaleString("en-IN")} ${word}${n === 1 ? "" : "s"}`;
const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** One tick per request, in the order they were sent, with room for 200. The one that got paid stands tallest. */
function Ticks({ slots }: { slots: Slot[] }) {
  const path = (kind: Slot, top: number) =>
    slots.reduce((d, slot, i) => (slot === kind ? `${d}M${i + 0.5} ${top}V10` : d), "");
  let unused = "";
  for (let i = slots.length; i < BATCH; i++) unused += `M${i + 0.5} 8.5V10`;
  return (
    <svg
      className="ticks"
      viewBox={`0 0 ${Math.max(BATCH, slots.length)} 10`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path className="ticks__waiting" d={path("waiting", 8.5) + unused} />
      <path className="ticks__refused" d={path("refused", 5)} />
      <path className="ticks__paid" d={path("paid", 0)} />
    </svg>
  );
}

/** The symbol without its relief, for browsers that can’t run WebGL. */
function PlainSymbol({ glyph }: { glyph: typeof RUPEE }) {
  const [x0, y0, x1, y1] = glyph.bounds;
  return (
    <svg className="hero__symbol" viewBox={`${x0} ${-y1} ${x1 - x0} ${y1 - y0}`} focusable="false">
      <path d={glyph.path} transform="scale(1 -1)" />
    </svg>
  );
}

/**
 * The first screen: who Garv is, and a payout you can try to pay twice. The ₹
 * stands out of liquid metal (see lib/metal). It turns into a 1 when the
 * payout is claimed, and nothing you press after that can change it.
 */
export function Hero() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const header = useRef<HTMLElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const metal = useRef<Metal | null>(null);
  const batch = useRef(0);

  const [payout, setPayout] = useState(createPayout);
  const [slots, setSlots] = useState<Slot[]>([]);
  /** Where the latest press starts in `slots`, to tell “Paid” from “Already paid”. */
  const [latest, setLatest] = useState(0);
  /** True when WebGL isn’t available, so the symbol is shown as plain type. */
  const [plain, setPlain] = useState(false);

  const waiting = slots.filter((slot) => slot === "waiting").length;
  const requests = slots.length - waiting;
  const paid = slots.includes("paid");
  const message = !paid ? "Due." : slots.indexOf("paid") >= latest ? "Paid." : "Already paid.";
  const counts = `${plural(requests, "request")}, ${plural(paid ? 1 : 0, "payout")}.`;

  useEffect(() => {
    const nodes = [section.current, canvas.current, header.current, copy.current, art.current] as const;
    if (!nodes.every(Boolean)) return;
    const [stageEl, canvasEl, headerEl, copyEl, artEl] = nodes as unknown as [
      HTMLElement,
      HTMLCanvasElement,
      HTMLElement,
      HTMLElement,
      HTMLElement,
    ];

    const styles = getComputedStyle(stageEl);
    const ink = (token: string) => styles.getPropertyValue(token).trim();
    const drawing = createMetal(canvasEl, {
      inks: {
        ground: ink("--black"),
        lineNear: ink("--line"),
        lineFar: ink("--line-far"),
        foil: [ink("--foil-1"), ink("--foil-2"), ink("--foil-3")],
      },
      still: prefersStill(),
      exposure: 1,
      symbol: true,
      lines: 1,
      onLost: () => setPlain(true),
    });
    const measure = () => {
      if (!drawing) return;
      const stage = stageEl.getBoundingClientRect();
      const text = copyEl.getBoundingClientRect();
      const box = artEl.getBoundingClientRect();
      const wide = box.left >= text.right - 1;
      const far = 1e4;
      // The ₹ is about 0.7 times as wide as it is tall.
      const symbolHeight = Math.min(box.height * 0.9, box.width / 0.72);
      drawing.setLayout({
        width: stage.width,
        height: stage.height,
        symbol: {
          x: box.left - stage.left + box.width / 2,
          // A little low, because the relief pushes its lines upwards.
          y: box.top - stage.top + box.height * 0.52,
          height: symbolHeight,
        },
        calm: [
          wide
            ? { left: -far, top: -far, right: text.right - stage.left, bottom: far }
            : { left: -far, top: text.top - stage.top, right: far, bottom: far },
        ],
        taper: wide ? Math.min(420, stage.width * 0.24) : 36,
        top: wide ? -100 : headerEl.getBoundingClientRect().bottom - stage.top,
        // Finer lines on small symbols, but never so fine that they blur together.
        pitch: Math.min(10, Math.max(5, symbolHeight / 112)),
      });
    };

    metal.current = drawing;
    const resize = new ResizeObserver(measure);
    if (drawing) {
      resize.observe(stageEl);
      resize.observe(copyEl);
    }
    // Reported from a callback, because the server can't know it.
    const report = requestAnimationFrame(() => setPlain(!drawing));

    return () => {
      cancelAnimationFrame(report);
      resize.disconnect();
      drawing?.destroy();
      metal.current = null;
    };
  }, []);

  useEffect(() => () => cancelAnimationFrame(batch.current), []);

  const toStage = (x: number, y: number): Point => {
    const box = section.current?.getBoundingClientRect();
    return { x: x - (box?.left ?? 0), y: y - (box?.top ?? 0) };
  };
  const centreOf = (event: MouseEvent<HTMLElement>): Point => {
    const box = event.currentTarget.getBoundingClientRect();
    return toStage(box.left + box.width / 2, box.top + box.height / 2);
  };

  const send = (event: MouseEvent<HTMLElement>) => {
    const from = centreOf(event);
    const won = payout.claim();
    setLatest(slots.length);
    setSlots((all) => [...all, won ? "paid" : "refused"]);
    if (won) metal.current?.pay(from);
    else metal.current?.refuse(from);
  };

  const sendBatch = (event: MouseEvent<HTMLElement>) => {
    if (waiting) return;
    const from = centreOf(event);
    const first = slots.length;
    setLatest(first);
    setSlots((all) => [...all, ...Array<Slot>(BATCH).fill("waiting")]);

    // Every request takes its own time to arrive, so which one wins is luck.
    const spread = prefersStill() ? 0 : BATCH_SPREAD;
    const queue = Array.from({ length: BATCH }, (_, i) => ({ slot: first + i, order: Math.random() })).sort(
      (a, b) => a.order - b.order,
    );
    const box = section.current?.getBoundingClientRect();
    const scatter = (): Point => ({ x: Math.random() * (box?.width ?? 0), y: Math.random() * (box?.height ?? 0) });

    const began = performance.now();
    let rings = 0;
    const arrive = () => {
      const now = performance.now() - began;
      const answers: [number, Slot][] = [];
      while (queue.length && queue[0].order * spread <= now) {
        const won = payout.claim();
        if (won) metal.current?.pay(from);
        answers.push([queue.shift()!.slot, won ? "paid" : "refused"]);
      }
      // Eight rings stand in for the crowd. Two hundred would be noise.
      if (rings < 8 && now > (rings * spread) / 8) {
        metal.current?.refuse(scatter(), 0.6);
        rings++;
      }
      if (answers.length)
        setSlots((all) => {
          const next = all.slice();
          for (const [slot, answer] of answers) next[slot] = answer;
          return next;
        });
      batch.current = queue.length ? requestAnimationFrame(arrive) : 0;
    };
    arrive();
  };

  const startOver = (event: MouseEvent<HTMLElement>) => {
    cancelAnimationFrame(batch.current);
    if (paid) metal.current?.reset(centreOf(event));
    setPayout(createPayout());
    setSlots([]);
    setLatest(0);
  };

  // Touch screens have no pointer to tilt the light with, so scrolling does it.
  useEffect(() => {
    if (!window.matchMedia("(pointer: coarse)").matches) return;
    const onScroll = () => metal.current?.tilt(window.scrollY / window.innerHeight);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const follow = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "mouse") metal.current?.point(toStage(event.clientX, event.clientY));
  };

  return (
    <section
      ref={section}
      id="top"
      className="hero"
      data-plain={plain || undefined}
      onPointerMove={follow}
      onPointerLeave={() => metal.current?.point(null)}
      aria-labelledby="hero-title"
    >
      <canvas ref={canvas} className="hero__field" aria-hidden="true" />

      <header ref={header} className="header">
        <a className="header__name" href="#top">
          {site.name}
        </a>
        <nav className="header__nav" aria-label="Sections">
          <a href="#work">Work</a>
          <a href="#about">About</a>
        </nav>
        <a className="button button--small header__cta" href={enquiryHref}>
          Email me
        </a>
      </header>

      <div
        ref={art}
        className="hero__art"
        aria-hidden="true"
        onPointerDown={(event) => metal.current?.refuse(toStage(event.clientX, event.clientY), 0.8)}
      >
        <PlainSymbol glyph={paid ? ONE : RUPEE} />
      </div>

      <div ref={copy} className="hero__copy">
        <h1 id="hero-title">{hero.title}</h1>
        <div className="demo">
          <h2 className="demo__title">{hero.demo.title}</h2>
          <div className="demo__controls">
            <button type="button" className="button button--solid" onClick={send}>
              {paid ? hero.demo.payAgain : hero.demo.pay}
            </button>
            <button type="button" className="button" onClick={sendBatch} aria-disabled={waiting > 0 || undefined}>
              {hero.demo.batch}
            </button>
          </div>
          <div className="demo__log">
            <p className="demo__status" aria-hidden="true">
              <strong>{message}</strong> {counts}
            </p>
            <button type="button" className="demo__reset" onClick={startOver} disabled={!slots.length}>
              {hero.demo.reset}
            </button>
            <Ticks slots={slots} />
            <p className="visually-hidden" role="status">
              {slots.length && !waiting ? `${message} ${counts}` : ""}
            </p>
          </div>
          <p className="demo__note">{hero.demo.note}</p>
        </div>
      </div>
    </section>
  );
}
