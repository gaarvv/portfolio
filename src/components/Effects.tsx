"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";

// WebGL only runs in the browser, and the page must not wait for it.
const ParticleScene = dynamic(() => import("@/components/ParticleScene"), { ssr: false });

/**
 * A ring that trails the pointer and grows over anything clickable, and
 * buttons that lean toward the pointer. Only on devices with a precise
 * pointer, and never with reduced motion. The system cursor stays visible.
 */
function Cursor() {
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ring.current;
    if (!el) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let shown = false;

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let rx = x;
    let ry = y;
    let scale = 1;
    let hover = false;
    let magnet: HTMLElement | null = null;

    const release = () => {
      if (magnet) magnet.style.transform = "";
      magnet = null;
    };

    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (!shown) {
        // Appear where the pointer is, rather than sliding in from the middle.
        shown = true;
        rx = x;
        ry = y;
        document.documentElement.classList.add("has-cursor");
      }
      const target = event.target instanceof Element ? event.target : null;
      hover = !!target?.closest("a, button");
      const next = target?.closest<HTMLElement>("[data-magnetic]") ?? null;
      if (next !== magnet) release();
      magnet = next;
      if (magnet) {
        const box = magnet.getBoundingClientRect();
        const dx = x - (box.left + box.width / 2);
        const dy = y - (box.top + box.height / 2);
        magnet.style.transform = `translate3d(${dx * 0.22}px, ${dy * 0.3}px, 0)`;
      }
    };

    // Like a drop of liquid, the ring stretches along the way it moves and
    // rounds out again when it stops.
    let stretch = 0;
    let angle = 0;
    let raf = 0;
    const loop = () => {
      const px = rx;
      const py = ry;
      rx += (x - rx) * 0.2;
      ry += (y - ry) * 0.2;
      const vx = rx - px;
      const vy = ry - py;
      const speed = Math.min(Math.hypot(vx, vy), 50);
      if (speed > 0.4) angle = Math.atan2(vy, vx);
      stretch += ((speed / 50) * 0.55 - stretch) * 0.22;
      scale += ((hover ? 2.4 : 1) - scale) * 0.18;
      el.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${angle.toFixed(3)}rad) scale(${(scale * (1 + stretch)).toFixed(3)}, ${(scale * (1 - stretch * 0.45)).toFixed(3)})`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", release);

    return () => {
      cancelAnimationFrame(raf);
      release();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", release);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  return <div ref={ring} className="cursor" aria-hidden="true" />;
}

export function Effects() {
  return (
    <>
      <ParticleScene />
      <Cursor />
    </>
  );
}
