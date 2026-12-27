"use client";

import { useSyncExternalStore } from "react";
import LightPillar from "@/components/bits/LightPillar";
import { isStill, watchStill } from "@/lib/motion";

/**
 * The hero's light: Light Pillar from React Bits, in the site's two blues
 * (--light-1 at the top, --light-2 at the bottom). It turns slowly, leans
 * towards the pointer, and a click sends a pulse along it.
 *
 * Paused, it holds one still frame and stops answering the pointer. With
 * reduced motion set in the system it is always still, because the component
 * reads that setting itself. Without WebGL2 it draws nothing, and the hero is
 * plain black.
 */
export function HeroLight() {
  const still = useSyncExternalStore(watchStill, isStill, () => false);
  return (
    <div className="hero__light" aria-hidden="true">
      <LightPillar
        topColor="#2a3cff"
        bottomColor="#8db4ff"
        pillarRotation={-16}
        paused={still}
        intro={!still}
        interactive={!still}
        clickPulse={!still}
      />
    </div>
  );
}
