"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useId, useRef } from "react";

type Props = {
  src: StaticImageData;
  alt: string;
  sizes: string;
  className?: string;
};

/**
 * An image that behaves like a reflection on water: it ripples and settles
 * the first time it scrolls into view, and wobbles while a mouse rests on it.
 * The ripple is an SVG turbulence filter, applied only while it moves, so a
 * still image costs nothing. Skipped with reduced motion.
 */
export function LiquidImage({ src, alt, sizes, className = "" }: Props) {
  const filterId = `liquid-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const frame = useRef<HTMLDivElement>(null);
  const noise = useRef<SVGFETurbulenceElement>(null);
  const map = useRef<SVGFEDisplacementMapElement>(null);

  useEffect(() => {
    const el = frame.current;
    const turbulence = noise.current;
    const displacement = map.current;
    if (!el || !turbulence || !displacement) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let running = false;
    let hover = false;
    let wobble = 0;
    let impulse = 0;
    const born = performance.now();

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
      displacement.setAttribute("scale", "0");
      el.style.filter = "";
      el.classList.remove("is-liquid");
      wobble = 0;
      impulse = 0;
    };

    const tick = (now: number) => {
      const t = (now - born) / 1000;
      wobble += ((hover ? 24 : 0) - wobble) * 0.07;
      impulse *= 0.935;
      const scale = wobble + impulse;
      if (scale < 0.2 && !hover) {
        stop();
        return;
      }
      displacement.setAttribute("scale", scale.toFixed(2));
      turbulence.setAttribute(
        "baseFrequency",
        `${(0.0065 + Math.sin(t * 0.9) * 0.0016).toFixed(5)} ${(0.012 + Math.cos(t * 0.7) * 0.0022).toFixed(5)}`,
      );
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running) return;
      running = true;
      el.style.filter = `url(#${filterId})`;
      el.classList.add("is-liquid");
      raf = requestAnimationFrame(tick);
    };

    const observer =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              if (!entries.some((entry) => entry.isIntersecting)) return;
              observer?.disconnect();
              impulse = 85;
              start();
            },
            { threshold: 0.3 },
          )
        : null;
    observer?.observe(el);

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const enter = () => {
      hover = true;
      impulse = Math.max(impulse, 28);
      start();
    };
    const leave = () => {
      hover = false;
    };
    if (fine) {
      el.addEventListener("pointerenter", enter);
      el.addEventListener("pointerleave", leave);
    }

    return () => {
      observer?.disconnect();
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      stop();
    };
  }, [filterId]);

  return (
    <>
      <div ref={frame} className={`liquid ${className}`.trim()}>
        <Image src={src} alt={alt} sizes={sizes} quality={90} placeholder="blur" />
      </div>
      <svg className="liquid__defs" aria-hidden="true" focusable="false">
        <filter id={filterId} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feTurbulence ref={noise} type="fractalNoise" baseFrequency="0.0065 0.012" numOctaves={2} seed={4} result="noise" />
          <feDisplacementMap ref={map} in="SourceGraphic" in2="noise" scale={0} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
    </>
  );
}
