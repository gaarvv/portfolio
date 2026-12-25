# Design

The page sells one thing: Garv builds AI products and B2B platforms, and every claim on it can be checked. In December 2026 Garv found the previous version (black, yellow, particles, 16 screens long) average-looking and too long. The next draft, in green and pink, he found ugly. He asked for premium, so the page has no colour of its own. Later that month he asked for richer 3D behind the page, in the spirit of React Bits, shadcn and other premium sites, so its engraved lines became liquid metal.

## The idea

Payouts that must run once. The page borrows from things that are printed so they can't be copied, like banknotes and share certificates: fine engraved lines, and one big symbol in polished metal.

The first screen lets you test the claim. A chrome ₹ stands out of a pool of liquid metal, beside the words “Try to pay this twice”. Press **Pay** and a ripple turns it into a 1. Press it again, or send 200 requests at once, and it stays 1.

The hero is the main event. The same metal, dimmer and without the symbol, runs behind the two other dark sections, so the page opens and closes on it. The pearl sections stay still: they are where you read.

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
| `--foil-1`, `-2`, `-3`     | `#4e4f55`, `#c6c8ce`, `#ffffff` | The metal: shadow, body, highlight            |

Emphasis comes from brightness, never from colour: headings and links at full strength, everything else quiet. To try another metal, change the two line tokens and the three foil tokens. The shader reads them from the CSS.

Sections meet in clean cuts. Striped bands were tried and looked like barcodes.

## Type

- **Prata** for headings, numbers and the quote. Tight tracking, close to −0.03em at the largest sizes.
- **Anek Latin** for everything else, in weights 400 and 500 only.

Both are in `src/fonts`, cut down to the characters the page can use, so the build doesn't depend on Google Fonts. **If you add a character outside Latin-1** (Hindi text, say), rebuild the files from the full fonts first, or it will fall back to another typeface. Prata has no ₹ or … in its file, so keep those in the text face.

Sentence case everywhere. No uppercase labels, no numbering, no pill badges. Borders are 1px.

## The liquid metal

`src/lib/metal.ts` is one WebGL2 fragment shader and no 3D library. For every pixel it works out how high a slowly moving surface is at that point, then lights it as polished metal in a dark studio.

1. **The surface.** A few slow waves, each bent by the one before, so the ridges curl like poured mercury instead of running straight. In the hero, the ₹'s outline (`src/lib/glyphs.ts`) is filled and blurred into a height map and stands out of the surface. The flow barely moves its face, so it reads as solid.
2. **The reflection.** The slope gives each pixel a direction, and the direction says which part of the studio it reflects: a long soft box, a thin strip light, a glow overhead and a black floor. Metal is nothing but its reflections, which is why this reads as chrome and not as grey paint.
3. **Pearl.** Where the surface turns away from the viewer it picks up a faint warm-to-cool tint, like nacre. The colour channels are only slightly out of step, so it never becomes a rainbow.
4. **Engraved lines**, kept from the previous version. They ride over the relief and get thicker where the slope faces away from the light, which is how engravers shade. Full strength in the hero, about half behind the other sections.

Words stay readable: the metal darkens under text, and the lines stop before it. The hero measures its own text box. Other sections mark their text with `data-calm`, and `MetalWindow.tsx` measures those.

What moves it:

- **Pay** sends a ripple that turns ₹ into 1 as it passes. Requests that are turned away send ripples that die at the symbol's edge.
- The mouse pushes a dent through the metal and leaves small ripples when it moves fast. Moving it sideways turns the studio's lights; on touch screens, scrolling does. A click or tap sends a ripple.
- Scrolling stirs the flow. The flow also drifts slower than the page, so it seems to lie deeper.
- On load, the symbol rises and the lights sweep across it once.

Where it runs: in `Hero.tsx`, with the symbol, and through `MetalWindow.tsx`, the first child of the marketplace section and of the contact footer. Each canvas sits inside its own section and scrolls with it, so nothing lags behind.

What it costs:

- No library. The shader and its window component are about 7 KB of JavaScript, gzipped.
- A canvas draws only while it is on screen, and never more than about 3.2 million pixels a frame.
- If frames keep arriving late (below about 25 a second), it draws fewer pixels, down to about half as many. After 15 seconds with no scrolling or pointer, it runs at half the frame rate.

To change the look:

- the flow: `flowAt` in `metal.ts`. The `430.0` is the size of its waves, and the `32.0` in `heightsAt` is their height;
- the lights: `studio`;
- the pearl: `pearl`, and the `0.6` where it is mixed in;
- the symbol's height: the `0.075` in `heightsAt`;
- line spacing: `pitch` in `Hero.tsx` and `MetalWindow.tsx`. Line strength: `lines`;
- brightness, per section: `exposure`. The marketplace uses 0.85, because more text sits on it.

The symbol is Rozha One, not Prata: its fat strokes give the relief a broad face to catch the light.

## The demo is honest

`src/lib/payout.ts` holds the rule: checking the state and changing it happen in one step. The 200 requests come back in random order and each one really calls `claim()`, so a different request wins each time. The note under it says it's a demo and that no money moves. Keep that.

## Layout

1. Hero: who, and the demo. Side by side on wide screens and on phones held sideways, stacked otherwise.
2. Offerava, shown by its screens.
3. The B2B marketplace from Garv's day job, shown by two response times drawn to scale. It isn't named, at his request.
4. PaperMind, shown by what it says when it doesn't know. CodeSage gets one line under it.
5. About: one sentence and six facts.
6. Contact: one action, an email.

## Works everywhere

- Reduced motion: one still frame of the metal, no ripples, no smooth scrolling, and the symbol simply changes.
- No WebGL, or the browser drops the context: the hero shows the symbol flat and the demo still works. The other dark sections are plain black.
- No JavaScript: the demo is hidden, and the rest of the page is complete.
- Every control is at least 44px tall, and every one has a visible focus ring.

## Preview image

`src/app/opengraph-image.jpg` is a screenshot of the real hero at 1200 × 630, with the navigation and the demo hidden, the headline set at 62px on four lines, and the site's address added at the bottom left. It's kept under 300 KB because WhatsApp skips heavy previews. If the headline or the metal changes, take it again.

## Rules that still hold

- No claim without its source. No invented clients, quotes or numbers.
- The marketplace from Garv's day job stays unnamed, here, on the page and in `public/llms.txt`. Its figures may stay.
- If a section is added, cut one. The page should stay around five screens on a laptop.
