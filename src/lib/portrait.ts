import type { StaticImageData } from "next/image";
import photo from "@/assets/garv.jpg";
import face from "@/assets/garv-face.jpg";

/**
 * Garv's photo, for the first screen. It is his own photo, enlarged 2× and
 * graded, and the face cropped from it sits beside "Let's work together"
 * (see "The photo" in DESIGN.md). Set either to null and the page does
 * without it: the first screen falls back to the grey stage.
 */
export const portrait: StaticImageData | null = photo;
export const avatar: StaticImageData | null = face;
