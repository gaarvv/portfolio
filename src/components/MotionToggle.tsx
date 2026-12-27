"use client";

import { useSyncExternalStore } from "react";
import { isStill, setStill, watchStill } from "@/lib/motion";

/**
 * Pauses everything on the page that moves by itself, the 3D scenes and the
 * project demos, and is remembered for the next visit (see lib/motion). On
 * phones the header's copy is just the icon; screen readers still hear it.
 */
export function MotionToggle({ className = "" }: { className?: string }) {
  const still = useSyncExternalStore(watchStill, isStill, () => false);
  return (
    <button type="button" className={`motion ${className}`.trim()} onClick={() => setStill(!still)}>
      <svg className="motion__icon" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
        <path d={still ? "M3 1.5v9l7.5-4.5z" : "M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z"} />
      </svg>
      <span className="motion__label">{still ? "Play motion" : "Pause motion"}</span>
    </button>
  );
}
