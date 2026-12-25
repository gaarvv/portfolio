# Design

The page sells one thing: Garv builds AI products and B2B platforms, and every claim on it can be checked. In December 2026 Garv found the previous version (black, yellow, particles, 16 screens long) average-looking and too long. This version is about a third of the length and is built around one idea.

## The idea

Payouts that must run once. The page borrows from things that are printed so they can't be copied, like banknotes and cheques: fine engraved lines, two inks, one big symbol.

The first screen lets you test the claim. A ₹ stands out of a field of engraved lines, above the words “Try to pay this twice”. Press **Pay** and a wave turns it into a 1. Press it again, or send 200 requests at once, and it stays 1. That is the only spectacle on the page. Everything after it is quiet.

## Palette

| Token      | Value     | Use                                                       |
| ---------- | --------- | --------------------------------------------------------- |
| `--bottle` | `#04332a` | Dark ground, and the ink on light grounds                 |
| `--mint`   | `#e3f4e9` | Light ground, and the ink on dark ones                    |
| `--field`  | `#7fe3b4` | Engraved lines, the “before” bar, the ticks               |
| `--pink`   | `#ff86ab` | The accent on dark: Pay, the paid tick, the “after” bar   |
| `--blush`  | `#ffc9d8` | The accent as a ground (About)                            |
| `--rose`   | `#b3124f` | The accent on light: focus rings and link underlines      |

Grounds alternate: bottle, mint, bottle, mint, blush, bottle. Where dark meets light, the dark breaks up into thinner and thinner lines (`--thinning` in `globals.css`), so the engraving carries on down the page.

## Type

- **Rozha One** (Indian Type Foundry) for anything big. Its thick stems and hairlines come from the same era as engraved currency. Don't use it below about 1.6rem: the hairlines vanish.
- **Anek Latin** (Ek Type, Mumbai) for everything else.

Both are in `src/fonts`, cut down to the characters the page can use, so the build doesn't depend on Google Fonts. **If you add a character outside Latin-1** (say, Hindi text or an arrow other than →), rebuild the files from the full fonts first, or it will fall back to another typeface.

Sentence case everywhere. No uppercase labels, no numbering, no pill badges.

## The engraving

`src/lib/engraving.ts` is one WebGL fragment shader and no 3D library.

1. The symbol's outline (`src/lib/glyphs.ts`) is filled and blurred into a height map.
2. Each pixel shifts its line by the height at that point, so lines climb over the symbol.
3. The slope sets the line's thickness, and that shading is what makes it look solid.

Lines thin out to nothing before they reach the text, wherever the layout puts it. `Hero.tsx` measures the text and the symbol's box and passes them in. The canvas draws only while something is moving, and never more than about 4 million pixels.

To change the look: line spacing is `pitch` in `Hero.tsx`, relief height is the `0.075` in `heightAt`, and the direction of the light is `angle` in `draw`.

## The demo is honest

`src/lib/payout.ts` holds the rule: checking the state and changing it happen in one step. The 200 requests come back in random order and each one really calls `claim()`, so a different request wins each time. The note under it says it's a demo and that no money moves. Keep that.

## Layout

1. Hero: who, and the demo. Side by side on wide screens and on phones held sideways, stacked otherwise.
2. Offerava, shown by its screens.
3. Erovians, shown by two response times drawn to scale.
4. PaperMind, shown by what it says when it doesn't know.
5. About: one sentence and six facts.
6. Contact: one action, an email.

## Works everywhere

- Reduced motion: no waves, no smooth scrolling, and the symbol simply changes.
- No WebGL: the symbol is shown as plain type, and the demo still works.
- No JavaScript: the demo is hidden, and the rest of the page is complete.
- Every control is at least 44px tall, and every one has a visible focus ring.

## Preview image

`src/app/opengraph-image.jpg` is a screenshot of the real hero at 1200 × 630 without the demo. It's kept under 300 KB because WhatsApp skips heavy previews. If the headline changes, take it again.

## Rules that still hold

- No claim without its source. No invented clients, quotes or numbers.
- If a section is added, cut one. The page should stay around five screens on a laptop.
