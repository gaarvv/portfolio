# Design

The page sells one thing: Garv builds AI products and B2B platforms, and ships them. The proof is four live products you can watch running and open, plus the figures from his day job.

How it got here, in December 2026: a black-and-yellow version felt average and too long, a green-and-pink one ugly, and a liquid-metal one (chrome, then aluminium) "pathetic". Garv asked for no metal at all, but something futuristic, techy and premium in the way Awwwards and Dribbble sites are. A dot-matrix sketch was rejected. Particles in real 3D were approved, with every section dark and a modern typeface. He then asked for the page to stop centring on the payout demo, and to show his products instead, with a demo on hover and a link on click. Later that month the particle G in the hero was called "absolutely pathetic", and three more particle figures were turned down too. The hero now has a pillar of light from React Bits, the demos play as soon as they come into view, and the projects sit on a rail that slides sideways as you scroll. After that he asked for the rail on phones too, for the pause button to leave the header, and for the site to be faster.

## The idea

Light in the dark. The page is a night sky, and the only colour on it is light: a pillar of blue light in the hero, and a landscape of points that rolls towards you behind the marketplace and the contact section. Everything else is quiet type on black, so the four demos are the brightest things on the page after the light.

## Palette

| Token        | Value                      | Use                                                      |
| ------------ | -------------------------- | -------------------------------------------------------- |
| `--black`    | `#05060a`                  | The ground, and the ink on light buttons                 |
| `--pearl`    | `#eef1f8`                  | The ink, and light buttons                               |
| `--panel`    | `#0b0d15`                  | About's ground, one step up                              |
| `--quiet`    | `#9aa1b3`                  | Running text, captions, stacks                           |
| `--hair`     | pearl at 12%               | Hairlines, the demo frames and the rail's progress bar   |
| `--light-1`  | `#2a3cff`                  | The pillar's top, the terrain's dim end, and selection   |
| `--light-2`  | `#8db4ff`                  | The pillar's foot, the terrain's middle, each project's kind |
| `--light-3`  | `#ffffff`                  | The terrain's brightest points                           |

The terrain reads the three light tokens and the ground from the CSS, so changing them recolours it too. The pillar's two colours are written out in `src/components/HeroLight.tsx`; change them there to match.

## Type

Geist, from the `geist` npm package (self-hosted by `next/font`), in weights 400 to 600. Headings are tight: −0.045em in the hero, −0.06em for the big section titles. Sentence case everywhere. No uppercase labels, no numbering, no pill badges. Borders are 1px, corners square.

## Layout

1. Hero: who, one line of proof, **See the work** and **GitHub**. Side by side on wide screens and on phones held sideways, with the light to the right of the words; stacked otherwise, with the light behind them.
2. Work: "Built, shipped, live." and four cards, in Garv's order: Offerava (his own product, so it leads), CodeSage, Crochet, PaperMind. Wherever a whole card fits on the screen, phones included, the section pins and the cards slide past sideways as you scroll, one to a screen with the next peeking in, and a bar along the bottom shows how far along you are. The page checks the fit by measuring the cards, so it holds for any screen and text size: phones from about 620 px tall, tablets held upright, laptops from 1280 × 600. On phones the demo sits above the words. Where the cards don't fit (a phone held sideways, a short window), with reduced motion and without JavaScript, they sit in a grid: on wide screens the first and last take the full width with the words beside the demo, mirrored, and the two between share a row.
3. The B2B marketplace from his day job, shown by two response times drawn to scale, with the escrow figures in its text. It isn't named, at his request.
4. About: one sentence and six facts.
5. Contact: one action, an email.

## The project cards

Each card is a poster, a demo video, and the words. The whole card is one link to the live site, opening in a new tab, and the live address is printed on it so you know where it goes. **Code on GitHub** sits above that link, so it can be clicked on its own.

- A demo starts from the beginning as soon as a quarter of it is in view, and stops and rewinds when it leaves, so on the rail one demo plays at a time. Once the page has loaded, a card a little way off starts loading its video, so it plays at once; not on a slow connection, where it would compete with what's on screen.
- With motion paused or reduced, or when the browser asks to save data, a demo plays only while the pointer is over its card or the card has keyboard focus.
- The poster is the video's first frame, so the switch is invisible. Where WebM can't play, the poster simply stays.

The demos are real recordings of the live sites, made with Playwright and re-encoded with the ffmpeg build Playwright ships: 960 × 600 VP9 WebM, no sound, 13 to 16 seconds, 0.2 to 1 MB each, about 2.1 MB for all four. They live in `public/work`, the posters in `src/assets/work`. Each tour shows the product doing its job: Offerava's job cards and résumé, CodeSage's first level being solved until the train arrives, Crochet's shop, and PaperMind answering a question with the source lines highlighted.

## The light and the terrain

**The light** in the hero is Light Pillar from [React Bits](https://reactbits.dev), copied into `src/components/bits/` (its licence is in `THIRD_PARTY_NOTICES.md`) and set up in `HeroLight.tsx`. Its shaders and drawing are as published; its renderer was moved into a Web Worker (see What it costs). It has the site's two blues, tilted to −16° so it clears the header. It is raw WebGL2 with no dependencies, a ray-marched column of light drawn at reduced resolution and then bloomed. It turns slowly, leans towards the pointer, and a click sends a pulse along it. On wide screens it sits right of the words and fades in from its left edge; on phones it fills the hero, with a shade under the header and a scrim under the words.

**The terrain**, behind the marketplace and the contact section, is `src/lib/field.ts`: one WebGL2 renderer written for this site, with no 3D library. It is a grid of points seen in perspective, with slow swells, fog in the distance, and dimmer patches under text. Each point is a sprite placed by the vertex shader and drawn as a soft disc, added on top of the others so dense areas glow. The ground brightens near the pointer, and a click sends a wave across it. Sections mark their text with `data-calm`, and `SceneWindow.tsx` measures it.

On load the headline settles in word by word, then the lead and the actions, and once the page has loaded the light sweeps in behind them. The entrance is plain CSS, so the words are in the page, faint and soft, from the first paint.

**Pause motion**, beside the projects, stops everything that moves by itself (the light, the terrain and the demos) and turns into **Play motion**. Paused, the light holds one frame and stops following the pointer. The setting lives in `src/lib/motion.ts`. It is remembered for the next visit, and until someone chooses, it follows the system's reduced-motion setting. A visitor who paused last time gets no entrance, because the layout's first script marks the page `still` before it paints. With reduced motion set in the system the light stays still even after **Play motion**, because the component reads that setting itself.

What it costs:

- The light draws in a Web Worker, on a canvas handed over with `transferControlToOffscreen`, so starting WebGL and drawing each frame happen off the page's main thread, which stays free for scrolling and tapping. The page tells it the size, the pointer, whether it's on screen and the settings (`light-pillar/engine.ts` and `worker.ts`). Where a worker can't use WebGL2 (Safari before 17), it draws on the page instead.
- Nothing 3D starts until the page has loaded and the browser is idle (`src/lib/settled.ts`). The light's code and the terrain's are separate chunks, fetched only then, and a terrain only when its section comes within a screen of view. Shaders compile in the background where the browser can (`KHR_parallel_shader_compile`).
- Neither starts where the browser would draw WebGL in software, on the processor (`failIfMajorPerformanceCaveat`): there the sections are plain black.
- The stylesheet comes inside the page (`experimental.inlineCss`), so the first paint doesn't wait on a second request.
- Both draw only while they are on screen. The light also stops while the tab is hidden; paused, it draws a frame only when its size changes.
- The light is ray-marched at 60% of its size in CSS pixels (50% on touch screens), then scaled up. If frames keep arriving late, it goes down to half of that.
- A terrain draws at no more than about 3.2 million pixels a frame. Phones and small windows get a 300 × 100 grid instead of 560 × 150. If frames keep arriving late, it draws fewer pixels, down to about half; after four easy seconds it draws more again, at most twice.
- When destroyed, a terrain deletes its buffers and program, and a late callback can't draw over a newer one. The light does the same with its own.

To change the look: the light's colours, angle and speed are props in `HeroLight.tsx`, and the component lists the rest (width, twist, bloom, quality and more). The terrain's grid size is in `createField`; its shape, fog and glow are in the vertex shader; brightness per section is `exposure` (the marketplace uses 0.85).

## Works everywhere

- Reduced motion: the page starts paused, with **Play motion** beside the projects. The light holds one frame, nothing enters, there is no smooth scrolling, the projects sit in the grid instead of the rail, and no demo plays by itself. Hovering a card still plays its demo, because you asked for it.
- No WebGL, WebGL only in software, or the browser drops the context: the hero is plain black behind the words, the other dark sections too, and the chart keeps its CSS bars. The pause button stays, because the demos still play by themselves.
- No JavaScript: the page is complete, the cards sit in the grid with their posters and still link out, and the pause button is hidden.
- Every control is at least 44px tall, and every one has a visible focus ring. A focused card gets its ring around the whole card, and on the rail, tabbing to a card scrolls the page until that card is in the middle of the screen.

## Preview image

`src/app/opengraph-image.jpg` is a screenshot of the real hero at 1200 × 630, with the navigation, the lead and the actions hidden, and the site's address added at the bottom left. It's kept under 300 KB because WhatsApp skips heavy previews. If the headline or the light changes, take it again.

## Rules that still hold

- No claim without its source. No invented clients, quotes or numbers. Project descriptions come from each project's README and live site.
- The marketplace from Garv's day job stays unnamed, here, on the page and in `public/llms.txt`. Its figures may stay.
- If a section is added, cut one.
