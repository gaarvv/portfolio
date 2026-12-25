# Design

The page sells one thing: Garv builds AI products and B2B platforms, and every claim on it can be checked. In December 2026 Garv found the previous version (black, yellow, particles, 16 screens long) average-looking and too long. The next draft, in green and pink, he found ugly. He asked for premium, so this version has no colour of its own.

## The idea

Payouts that must run once. The page borrows from things that are printed so they can't be copied, like banknotes and share certificates: fine engraved lines, and one big symbol in polished metal.

The first screen lets you test the claim. A ₹ stands out of a field of engraved lines, above the words “Try to pay this twice”. Press **Pay** and a wave turns it into a 1. Press it again, or send 200 requests at once, and it stays 1. That is the only spectacle on the page. Everything after it is quiet.

## Palette

Black, pearl, and light. The only colour on the page is inside the screenshots of the work.

| Token                      | Value                           | Use                                           |
| -------------------------- | ------------------------------- | --------------------------------------------- |
| `--black`                  | `#0a0a0b`                       | Dark ground, and the ink on light grounds     |
| `--pearl`                  | `#f4f3f1`                       | Light ground, and the ink on dark ones        |
| `--stone`                  | `#e5e3df`                       | About's ground                                |
| `--quiet`                  | `#59585a`, or `#a4a4a9` on dark | Running text and captions                     |
| `--hair`                   | the ink at about 23%            | Hairlines                                     |
| `--line`, `--line-far`     | `#85868c`, `#232427`            | Engraved lines, beside the symbol and far off |
| `--foil-1`, `-2`, `-3`     | `#4e4f55`, `#c6c8ce`, `#ffffff` | The symbol's metal: shadow, body, highlight   |

Emphasis comes from brightness, never from colour: headings and links at full strength, everything else quiet. To try another metal, change the two line tokens and the three foil tokens. The shader reads them from the CSS.

Sections meet in clean cuts. Striped bands were tried and looked like barcodes.

## Type

- **Prata** for headings, numbers and the quote. Tight tracking, close to −0.03em at the largest sizes.
- **Anek Latin** for everything else, in weights 400 and 500 only.

Both are in `src/fonts`, cut down to the characters the page can use, so the build doesn't depend on Google Fonts. **If you add a character outside Latin-1** (Hindi text, say), rebuild the files from the full fonts first, or it will fall back to another typeface. Prata has no ₹ or … in its file, so keep those in the text face.

Sentence case everywhere. No uppercase labels, no numbering, no pill badges. Borders are 1px.

## The engraving

`src/lib/engraving.ts` is one WebGL fragment shader and no 3D library.

1. The symbol's outline (`src/lib/glyphs.ts`) is filled and blurred into a height map.
2. Each pixel shifts its line by the height at that point, so lines climb over the symbol.
3. The slope sets the line's thickness, and that shading is what makes it look solid. On the brightest edges the lines touch and close up into solid metal.
4. The metal is three greys in soft bands. They slide as the light tilts, which happens when the pointer moves, or on touch screens when you scroll.

Lines thin out to nothing before they reach the text, wherever the layout puts it. `Hero.tsx` measures the text and the symbol's box and passes them in. The canvas draws only while something is moving, and never more than about 4 million pixels.

The symbol is Rozha One, not Prata: its fat strokes give the relief a broad face to catch the light.

To change the look: line spacing is `pitch` in `Hero.tsx`, relief height is the `0.075` in `heightAt`, the bands are in `foilAt`, and the direction of the light is `angle` in `draw`.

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
- No WebGL: the symbol is shown flat, and the demo still works.
- No JavaScript: the demo is hidden, and the rest of the page is complete.
- Every control is at least 44px tall, and every one has a visible focus ring.

## Preview image

`src/app/opengraph-image.jpg` is a screenshot of the real hero at 1200 × 630 without the demo. It's kept under 300 KB because WhatsApp skips heavy previews. If the headline changes, take it again.

## Rules that still hold

- No claim without its source. No invented clients, quotes or numbers.
- If a section is added, cut one. The page should stay around five screens on a laptop.
