# Design

The page sells one thing: Garv builds AI products and B2B platforms, and ships them. The proof is four live products you can watch running and open, plus the figures from his day job.

How it got here, in December 2026: a black-and-yellow version felt average and too long, a green-and-pink one ugly, and a liquid-metal one (chrome, then aluminium) "pathetic". Garv asked for no metal at all, but something futuristic, techy and premium in the way Awwwards and Dribbble sites are. A dot-matrix sketch was rejected. Particles in real 3D were approved, with every section dark and a modern typeface. He then asked for the page to stop centring on the payout demo, and to show his products instead, with a demo on hover and a link on click.

## The idea

Light in the dark. The page is a night sky, and the only colour on it is light: a G made of about 24,000 points of light in the hero, over a landscape of points that rolls towards you. Everything else is quiet type on black, so the four demos are the brightest things on the page after the G.

## Palette

| Token        | Value                      | Use                                             |
| ------------ | -------------------------- | ----------------------------------------------- |
| `--black`    | `#05060a`                  | The ground, and the ink on light buttons        |
| `--pearl`    | `#eef1f8`                  | The ink, and light buttons                      |
| `--panel`    | `#0b0d15`                  | About's ground, one step up                     |
| `--quiet`    | `#9aa1b3`                  | Running text, captions, stacks                  |
| `--hair`     | pearl at 12%               | Hairlines and the demo frames                   |
| `--light-1`  | `#2a3cff`                  | The particles' dim end, and selection           |
| `--light-2`  | `#8db4ff`                  | The particles' middle, and each project's kind  |
| `--light-3`  | `#ffffff`                  | The particles' brightest points                 |

The renderer reads the three light tokens and the ground from the CSS, so changing them recolours the 3D too.

## Type

Geist, from the `geist` npm package (self-hosted by `next/font`), in weights 400 to 600. Headings are tight: −0.045em in the hero, −0.06em for the big section titles. Sentence case everywhere. No uppercase labels, no numbering, no pill badges. Borders are 1px, corners square.

## Layout

1. Hero: who, one line of proof, **See the work** and **GitHub**. Side by side on wide screens and on phones held sideways, stacked otherwise.
2. Work: "Built, shipped, live." and four cards, in Garv's order: Offerava (his own product, so it leads), CodeSage, Crochet, PaperMind. On wide screens the first and last take the full width with the words beside the demo, mirrored, and the two between share a row.
3. The B2B marketplace from his day job, shown by two response times drawn to scale, with the escrow figures in its text. It isn't named, at his request.
4. About: one sentence and six facts.
5. Contact: one action, an email.

## The project cards

Each card is a poster, a demo video, and the words. The whole card is one link to the live site, opening in a new tab, and the live address is printed on it so you know where it goes. **Code on GitHub** sits above that link, so it can be clicked on its own.

- With a mouse, the demo plays while the pointer is over the card, or while the card has keyboard focus, and goes back to its poster when you leave. A card near the screen starts loading its video, so it plays at once.
- On touch screens, a card plays while most of it is in view. It doesn't if motion is paused, reduced, or the browser asks to save data.
- The poster is the video's first frame, so the switch is invisible. Where WebM can't play, the poster simply stays.

The demos are real recordings of the live sites, made with Playwright and re-encoded with the ffmpeg build Playwright ships: 960 × 600 VP9 WebM, no sound, 13 to 16 seconds, 0.2 to 1 MB each, about 2.1 MB for all four. They live in `public/work`, the posters in `src/assets/work`. Each tour shows the product doing its job: Offerava's job cards and résumé, CodeSage's first level being solved until the train arrives, Crochet's shop, and PaperMind answering a question with the source lines highlighted.

## The particles

`src/lib/field.ts` is one WebGL2 renderer, with no 3D library. Every particle is a point sprite; the vertex shader places it and the fragment shader draws a soft disc, added on top of the others so dense areas glow.

- **The G.** The outline in `src/lib/glyphs.ts` (Rozha One's G, also the favicon) is drawn into a mask, and particles are scattered inside it with a little depth, so it turns like an object when the pointer moves. Near particles are white, far ones blue. A click on it sends the particles flying out and back together as an orb; the next click brings the G back. A ring of dust drifts around it.
- **The terrain.** A grid of points seen in perspective, with slow swells, fog in the distance, and dimmer patches under text. A click sends a wave across it. The hero measures its own text; other sections mark their text with `data-calm`, and `SceneWindow.tsx` measures those.
- On load the G gathers from scattered points while the headline settles in word by word, then the lead and the actions. The entrance is plain CSS, so the words are in the page from the start.

**Pause motion**, in the header, stops every scene at once and turns into **Play motion**. The setting lives in `src/lib/motion.ts`. It is remembered for the next visit, and until someone chooses, it follows the system's reduced-motion setting. A visitor who paused last time gets no entrance, because the layout's first script marks the page `still` before it paints. The same setting stops the demos playing by themselves on touch screens.

What it costs:

- A canvas draws only while it is on screen, at no more than about 3.2 million pixels a frame.
- Phones and small windows get half the particles (12,000 in the G, a 300 × 100 terrain instead of 560 × 150).
- If frames keep arriving late, it draws fewer pixels, down to about half. After four easy seconds it draws more again, at most twice.
- When destroyed, a scene deletes its buffers and program, and a late callback can't draw over a newer one.

To change the look: the particle counts and terrain size are in `createField`; the terrain's shape, fog and glow are in the vertex shader's terrain branch; brightness per section is `exposure` (the marketplace uses 0.85).

## Works everywhere

- Reduced motion: the page starts paused, with **Play motion** in the header. One still frame, no entrance, no smooth scrolling, no demos playing by themselves. Hovering a card still plays its demo, because you asked for it.
- No WebGL, or the browser drops the context: the hero shows the G flat, the other dark sections are plain black, and the chart keeps its CSS bars. With nothing to pause, there is no pause button.
- No JavaScript: the page is complete, and the cards show their posters and still link out.
- Every control is at least 44px tall, and every one has a visible focus ring. A focused card gets its ring around the whole card.

## Preview image

`src/app/opengraph-image.jpg` is a screenshot of the real hero at 1200 × 630, with the navigation, the pause button, the lead and the actions hidden, and the site's address added at the bottom left. It's kept under 300 KB because WhatsApp skips heavy previews. If the headline or the G changes, take it again.

## Rules that still hold

- No claim without its source. No invented clients, quotes or numbers. Project descriptions come from each project's README and live site.
- The marketplace from Garv's day job stays unnamed, here, on the page and in `public/llms.txt`. Its figures may stay.
- If a section is added, cut one.
