"use client";

import { useEffect, useRef } from "react";
import { createMetal, type Point } from "@/lib/metal";

/**
 * The liquid metal behind a dark section, without the hero's symbol. Put it
 * first inside a section with `position: relative`, and mark the blocks of
 * text with `data-calm` so the metal stays dark under them.
 *
 * Without scripts or WebGL the canvas stays hidden and the section is plain
 * black, as before.
 */
export function MetalWindow({ exposure = 1 }: { exposure?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const section = el?.parentElement;
    if (!el || !section) return;

    const styles = getComputedStyle(section);
    const ink = (token: string) => styles.getPropertyValue(token).trim();
    const metal = createMetal(el, {
      inks: {
        ground: ink("--black"),
        lineNear: ink("--line"),
        lineFar: ink("--line-far"),
        foil: [ink("--foil-1"), ink("--foil-2"), ink("--foil-3")],
      },
      still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      exposure,
      symbol: false,
      lines: 0.55,
      onLost: () => el.removeAttribute("data-ready"),
    });
    if (!metal) return;
    el.setAttribute("data-ready", "");

    const measure = () => {
      const box = section.getBoundingClientRect();
      const calm = [...section.querySelectorAll("[data-calm]")].map((node) => {
        const r = node.getBoundingClientRect();
        return { left: r.left - box.left, top: r.top - box.top, right: r.right - box.left, bottom: r.bottom - box.top };
      });
      metal.setLayout({
        width: box.width,
        height: box.height,
        calm,
        taper: Math.min(260, box.width * 0.2),
        top: -1e4,
        pitch: 8,
      });
    };
    const resize = new ResizeObserver(measure);
    resize.observe(section);

    const local = (event: PointerEvent): Point => {
      const box = section.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    const follow = (event: PointerEvent) => {
      if (event.pointerType === "mouse") metal.point(local(event));
    };
    const leave = () => metal.point(null);
    const tap = (event: PointerEvent) => metal.ripple(local(event), event.pointerType === "mouse" ? 0.8 : 1);
    section.addEventListener("pointermove", follow);
    section.addEventListener("pointerleave", leave);
    section.addEventListener("pointerdown", tap);

    return () => {
      resize.disconnect();
      section.removeEventListener("pointermove", follow);
      section.removeEventListener("pointerleave", leave);
      section.removeEventListener("pointerdown", tap);
      metal.destroy();
    };
  }, [exposure]);

  return <canvas ref={canvas} className="metal" aria-hidden="true" />;
}
