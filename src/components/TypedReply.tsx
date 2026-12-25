"use client";

import { useEffect, useMemo, useRef, useState } from "react";

/**
 * Types a sentence out once, the first time it scrolls into view, like a reply
 * arriving. This is the page's one signature move.
 *
 * Adapted from TextType by React Bits (https://reactbits.dev, MIT + Commons
 * Clause). It keeps TextType's grapheme splitting and caret, and drops GSAP,
 * looping, deleting and typos, so the page ships no animation library.
 *
 * Nothing depends on the script. The server sends the whole sentence, an
 * invisible copy holds its final size so nothing on the page moves, and
 * screen readers get the full sentence at once. With reduced motion, or when
 * the sentence is already on screen at load, it is simply shown.
 */

type Props = {
  text: string;
  className?: string;
  /** Pause before the first character, while the caret blinks. */
  thinkMs?: number;
  /** Average time per character. */
  charMs?: number;
};

function graphemes(value: string): string[] {
  if (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function") {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(segmenter.segment(value), (part) => part.segment);
  }
  return Array.from(value);
}

export function TypedReply({ text, className = "", thinkMs = 700, charMs = 42 }: Props) {
  const ref = useRef<HTMLParagraphElement>(null);
  const chars = useMemo(() => graphemes(text), [text]);
  // null means the whole sentence, exactly as the server sent it.
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer: number | undefined;
    let armed = false;

    const typeTo = (n: number) => {
      setCount(n);
      if (n < chars.length) {
        // Slightly uneven timing reads as typing rather than a ticker.
        timer = window.setTimeout(() => typeTo(n + 1), charMs * (0.6 + Math.random() * 0.8));
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!armed) {
          // The first report describes the page as loaded. If the sentence is
          // already on screen, leave it alone rather than blank it.
          if (entry.isIntersecting) {
            observer.disconnect();
            return;
          }
          armed = true;
          setCount(0);
          return;
        }
        if (entry.intersectionRatio >= 0.5) {
          observer.disconnect();
          timer = window.setTimeout(() => typeTo(1), thinkMs);
        }
      },
      { threshold: [0, 0.5] },
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [chars, thinkMs, charMs]);

  const phase =
    count === null ? "full" : count === 0 ? "thinking" : count < chars.length ? "typing" : "done";
  const shown = count === null ? text : chars.slice(0, count).join("");

  return (
    <p ref={ref} className={`typed ${className}`.trim()} data-phase={phase}>
      <span className="visually-hidden">{text}</span>
      <span className="typed__sizer" aria-hidden="true">
        {text}
      </span>
      <span className="typed__live" aria-hidden="true">
        {shown}
        {phase === "full" ? null : <span className="typed__caret" />}
      </span>
    </p>
  );
}
