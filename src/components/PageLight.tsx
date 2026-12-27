"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
import { isStill, watchStill } from "@/lib/motion";
import { whenSettled } from "@/lib/settled";

// Its own chunk, fetched only when the light starts, so the page's first
// scripts are smaller.
const LightPillar = dynamic(() => import("@/components/bits/LightPillar"), { ssr: false });

type Quality = "medium" | "high";

/** Where the light stands in a section (a share of the screen's width) and how bright it is there. */
type Place = { x: number; power: number };

/**
 * The page's light: Light Pillar from React Bits, in the site's two blues
 * (--light-1 at the top, --light-2 at the bottom), fixed behind every section
 * so it stays with you down the page. Each section marked `data-light` says in
 * its CSS where the light stands behind it and how bright it is (`--light-x`,
 * `--light-power`), so it can stand clear of the words, and the light glides
 * there as that section reaches the middle of the screen. It turns slowly,
 * faster while the page scrolls, leans towards the pointer, and a click sends
 * a pulse along it.
 *
 * It starts once the page has loaded, so the words come first and setting up
 * WebGL doesn't hold them up; its own entrance sweeps it in. On touch screens
 * it is drawn from fewer pixels, which a soft light doesn't show, to spare
 * phones' batteries. Paused, it holds one still frame, stops answering the
 * pointer and the scrolling, and moves between sections without gliding. With
 * reduced motion set in the system it is always still, because the component
 * reads that setting itself. Without WebGL2, or where the browser could only
 * draw it slowly in software, it draws nothing, and the page is plain black.
 */
export function PageLight() {
  const still = useSyncExternalStore(watchStill, isStill, () => false);
  const [quality, setQuality] = useState<Quality | null>(null);
  const [place, setPlace] = useState<Place | null>(null);

  useEffect(
    () => whenSettled(() => setQuality(window.matchMedia("(pointer: coarse)").matches ? "medium" : "high")),
    [],
  );

  // Follow the section in the middle of the screen.
  useEffect(() => {
    if (!quality) return;
    const sections = [...document.querySelectorAll<HTMLElement>("[data-light]")];
    if (!sections.length) return;
    let places = new Map<HTMLElement, Place>();
    const read = () => {
      places = new Map(
        sections.map((el) => {
          const styles = getComputedStyle(el);
          const number = (name: string, fallback: number) => {
            const value = parseFloat(styles.getPropertyValue(name));
            return Number.isFinite(value) ? value : fallback;
          };
          return [el, { x: number("--light-x", 0.5), power: number("--light-power", 1) }];
        }),
      );
    };
    let frame = 0;
    const pick = () => {
      frame = 0;
      const middle = window.innerHeight / 2;
      let current = sections[0];
      for (const el of sections) if (el.getBoundingClientRect().top <= middle) current = el;
      const next = places.get(current);
      if (next) setPlace((was) => (was && was.x === next.x && was.power === next.power ? was : next));
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(pick);
    };
    // The places can change with the screen's size (see the CSS).
    const refresh = () => {
      read();
      request();
    };
    read();
    pick();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", refresh);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", refresh);
    };
  }, [quality]);

  return (
    <div className="light" aria-hidden="true">
      {quality && place ? (
        <LightPillar
          topColor="#2a3cff"
          bottomColor="#8db4ff"
          pillarRotation={-16}
          quality={quality}
          x={place.x}
          power={place.power}
          scrollRush
          paused={still}
          intro={!still}
          interactive={!still}
          clickPulse={!still}
        />
      ) : null}
    </div>
  );
}
