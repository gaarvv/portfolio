/**
 * The hero's monogram, as an outline from Rozha One (SIL Open Font License,
 * see THIRD_PARTY_NOTICES.md): the same G as the site's icon. Font units, y
 * pointing up.
 */
export type Glyph = { path: string; bounds: readonly [x0: number, y0: number, x1: number, y1: number] };

/** G, for Garv. */
export const MONOGRAM: Glyph = {
  path: "M315 -15Q179 -15 104.5 55.0Q30 125 30 270Q30 573 313 573Q364 573 417.5 548.0Q471 523 483.0 523.0Q495 523 503.0 535.5Q511 548 511 560H530V357H510Q510 433 450.5 493.0Q391 553 313 553Q253 553 222.0 488.5Q191 424 191.0 275.5Q191 127 222.5 66.0Q254 5 315 5Q411 5 411 176V250H348V270H588V250H541V0H522Q522 23 509.0 38.5Q496 54 475.5 54.0Q455 54 433.5 37.0Q412 20 383.5 2.5Q355 -15 315 -15Z",
  bounds: [30, -15, 588, 573],
};
