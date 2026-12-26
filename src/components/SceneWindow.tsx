"use client";

import { useEffect, useRef } from "react";
import { createField, type Point } from "@/lib/field";
import { isStill, watchStill } from "@/lib/motion";

/**
 * The particle terrain behind a dark section, without the hero's symbol. Put
 * it first inside a section with `position: relative`, and mark the blocks of
 * text with `data-calm` so the terrain dims under them.
 *
 * Without scripts or WebGL the canvas stays hidden and the section is plain
 * black.
 */
export function SceneWindow({ exposure = 1 }: { exposure?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const section = el?.parentElement;
    if (!el || !section) return;

    const styles = getComputedStyle(section);
    const ink = (token: string) => styles.getPropertyValue(token).trim();
    const field = createField(el, {
      inks: { ground: ink("--black"), low: ink("--light-1"), mid: ink("--light-2"), high: ink("--light-3") },
      still: isStill(),
      exposure,
      onLost: () => el.removeAttribute("data-ready"),
    });
    if (!field) return;
    el.setAttribute("data-ready", "");

    const measure = () => {
      const box = section.getBoundingClientRect();
      field.setLayout({
        width: box.width,
        height: box.height,
        calm: [...section.querySelectorAll("[data-calm]")].map((node) => {
          const r = node.getBoundingClientRect();
          return { left: r.left - box.left, top: r.top - box.top, right: r.right - box.left, bottom: r.bottom - box.top };
        }),
        taper: Math.min(260, box.width * 0.2),
        horizon: 0.18,
      });
    };
    // Text can move without the section changing size, when a font arrives or a line wraps.
    const resize = new ResizeObserver(measure);
    resize.observe(section);
    section.querySelectorAll("[data-calm]").forEach((node) => resize.observe(node));
    document.fonts?.ready.then(measure);

    const local = (event: PointerEvent): Point => {
      const box = section.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    const follow = (event: PointerEvent) => {
      if (event.pointerType === "mouse") field.point(local(event));
    };
    const leave = () => field.point(null);
    const tap = (event: PointerEvent) => field.ripple(local(event), event.pointerType === "mouse" ? 0.8 : 1);
    section.addEventListener("pointermove", follow);
    section.addEventListener("pointerleave", leave);
    section.addEventListener("pointerdown", tap);
    // The hero's control pauses this scene too.
    const stopWatching = watchStill((value) => field.setStill(value));

    return () => {
      stopWatching();
      resize.disconnect();
      section.removeEventListener("pointermove", follow);
      section.removeEventListener("pointerleave", leave);
      section.removeEventListener("pointerdown", tap);
      field.destroy();
    };
  }, [exposure]);

  return <canvas ref={canvas} className="scene" aria-hidden="true" />;
}
