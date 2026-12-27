"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
import { isStill, watchStill } from "@/lib/motion";
import { whenSettled } from "@/lib/settled";

// Its own chunk, fetched only when the light starts, so the page's first
// scripts are smaller.
const LightPillar = dynamic(() => import("@/components/bits/LightPillar"), { ssr: false });

type Quality = "medium" | "high";

/**
 * The hero's light: Light Pillar from React Bits, in the site's two blues
 * (--light-1 at the top, --light-2 at the bottom). It turns slowly, leans
 * towards the pointer, and a click sends a pulse along it.
 *
 * It starts once the page has loaded, so the words come first and setting up
 * WebGL doesn't hold them up; its own entrance sweeps it in. On touch screens
 * it is drawn from fewer pixels, which a soft light doesn't show, to spare
 * phones' batteries. Paused, it holds one still frame and stops answering the
 * pointer. With reduced motion set in the system it is always still, because
 * the component reads that setting itself. Without WebGL2, or where the
 * browser could only draw it slowly in software, it draws nothing, and the
 * hero is plain black.
 */
export function HeroLight() {
  const still = useSyncExternalStore(watchStill, isStill, () => false);
  const [quality, setQuality] = useState<Quality | null>(null);
  useEffect(
    () => whenSettled(() => setQuality(window.matchMedia("(pointer: coarse)").matches ? "medium" : "high")),
    [],
  );
  return (
    <div className="hero__light" aria-hidden="true">
      {quality ? (
        <LightPillar
          topColor="#2a3cff"
          bottomColor="#8db4ff"
          pillarRotation={-16}
          quality={quality}
          paused={still}
          intro={!still}
          interactive={!still}
          clickPulse={!still}
        />
      ) : null}
    </div>
  );
}
