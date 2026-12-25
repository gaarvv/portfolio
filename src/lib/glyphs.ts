/**
 * The two symbols that rise out of the hero's line field, as outlines from
 * Rozha One (SIL Open Font License, see src/fonts). Font units, y pointing up.
 */
export type Glyph = { path: string; bounds: readonly [x0: number, y0: number, x1: number, y1: number] };

/** ₹: the payout is due. */
export const RUPEE: Glyph = {
  path: "M421 560V540H239Q328 521 343 437H421V417H346V407Q346 340 290.0 304.0Q234 268 140 262V258Q191 251 223.0 224.0Q255 197 267.5 164.5Q280 132 289.0 100.0Q298 68 313.5 46.5Q329 25 353.5 25.0Q378 25 393 34L399 20Q367 -4 304.5 -4.0Q242 -4 201.5 20.5Q161 45 143.5 81.0Q126 117 114 154Q86 247 39 260V280H70Q208 280 208 407V417H30V437H206Q194 540 85 540H30V560Z",
  bounds: [30, -4, 421, 560],
};

/** 1: it has been paid, once. */
export const ONE: Glyph = {
  path: "M277 20H347V0H47V20H127V501L46 470L40 489L241 582H277Z",
  bounds: [40, 0, 347, 582],
};
