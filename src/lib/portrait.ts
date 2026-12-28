import type { StaticImageData } from "next/image";
import photo from "@/assets/garv.jpg";
import upright from "@/assets/garv-phone.jpg";
import face from "@/assets/garv-face.jpg";

/**
 * Garv's photo, for the first screen. It is his own photo, enlarged 2× and
 * graded, and the face cropped from it sits beside "Let's work together"
 * (see "The photo" in DESIGN.md). Set either to null and the page does
 * without it: the first screen falls back to the grey stage.
 */
export const portrait: StaticImageData | null = photo;
export const avatar: StaticImageData | null = face;

/**
 * The middle of the same photo, full height and 0.6 of the height wide,
 * for phones held upright. It's all a phone shows of the wide photo, so
 * phones needn't fetch and decode the rest. Cut it again whenever the photo
 * changes (see DESIGN.md), or set it to null and phones use the wide photo.
 */
export const portraitUpright: StaticImageData | null = upright;
