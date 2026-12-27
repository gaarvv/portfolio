"use client";

import { useEffect, useRef } from "react";
import type { createField as CreateField, Point } from "@/lib/field";
import { isStill, watchStill } from "@/lib/motion";
import { whenSettled } from "@/lib/settled";

/**
 * The particle terrain behind a dark section (see lib/field). Put
 * it first inside a section with `position: relative`, and mark the blocks of
 * text with `data-calm` so the terrain dims under them.
 *
 * The scene is built only when its section comes within a screen of view,
 * and not before the page has loaded, so the first screen never waits for it;
 * its code is fetched then too. Without scripts or WebGL, or where the browser
 * could only draw it slowly in software, the canvas stays hidden and the
 * section is plain black.
 */
export function SceneWindow({ exposure = 1 }: { exposure?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const section = el?.parentElement;
    if (!el || !section) return;

    let gone = false;
    let stopScene: (() => void) | undefined;
    let cancelWait: (() => void) | undefined;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        cancelWait = whenSettled(() => {
          import("@/lib/field").then(
            ({ createField }) => {
              if (!gone) stopScene = startScene(createField, el, section, exposure);
            },
            () => {
              // The code didn't arrive. The section stays plain black.
            },
          );
        });
      },
      { rootMargin: "100% 0px" },
    );
    near.observe(section);

    return () => {
      gone = true;
      near.disconnect();
      cancelWait?.();
      stopScene?.();
    };
  }, [exposure]);

  return <canvas ref={canvas} className="scene" aria-hidden="true" />;
}

/** Builds the terrain on the canvas and wires it to its section. Returns a function that takes it down. */
function startScene(
  createField: typeof CreateField,
  el: HTMLCanvasElement,
  section: HTMLElement,
  exposure: number,
): (() => void) | undefined {
  const styles = getComputedStyle(section);
  const ink = (token: string) => styles.getPropertyValue(token).trim();
  const field = createField(el, {
    inks: { ground: ink("--black"), low: ink("--light-1"), mid: ink("--light-2"), high: ink("--light-3") },
    still: isStill(),
    exposure,
    onLost: () => el.removeAttribute("data-ready"),
  });
  if (!field) return undefined;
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
  // The motion control pauses this scene too.
  const stopWatching = watchStill((value) => field.setStill(value));

  return () => {
    stopWatching();
    resize.disconnect();
    section.removeEventListener("pointermove", follow);
    section.removeEventListener("pointerleave", leave);
    section.removeEventListener("pointerdown", tap);
    field.destroy();
  };
}
