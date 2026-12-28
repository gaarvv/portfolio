# Design

The page sells one thing: Garv builds AI products and B2B platforms, and ships them. The proof is four live products you can watch running and open, plus the figures from his day job.

How it got here, in December 2026: a black-and-yellow version felt average and too long, a green-and-pink one ugly, and a liquid-metal one (chrome, then aluminium) "pathetic". Particles in 3D, a pillar of light from React Bits and then the same light run through the whole page followed; the light was found too laggy and removed. An x-ray lens that showed the code beneath each part of the page "looks bad", and it was set aside (it is in `git stash`). On 28 December Garv asked for ten award-winning portfolios to choose from, and chose Dennis Snellenberg's ([dennissnellenberg.com](https://dennissnellenberg.com), Awwwards Site of the Day on 4 April 2022): "premium and professional and smooth".

This site follows that one's layout and motion: the big running name over a portrait, the list of work with a preview that follows the pointer, round buttons that lean towards the pointer, the curved edge that flattens into the footer, the greeting in several languages. The words, the projects, the pictures and the code are Garv's own. None of Dennis Snellenberg's text, images or code is used.

## The idea

A first screen filled with Garv's photo and his name running across it, then white pages of quiet type, so the four demos are the brightest things below the fold. One colour, a blue, marks the one action: get in touch. Nothing is drawn with WebGL, and there is no canvas.

## Palette

| Token           | Value                | Use                                                         |
| --------------- | -------------------- | ----------------------------------------------------------- |
| `--stage`       | `#75746a`            | The first screen until the photo arrives, its average colour; white type on it is 4.6:1 |
| `--paper`       | `#ffffff`            | Every section after the first screen                        |
| `--ink`         | `#1c1d20`            | The ink, and round buttons on paper                         |
| `--night`       | `#1c1d20`            | The footer                                                  |
| `--night-2`     | `#141517`            | The menu, a step darker                                     |
| `--quiet`       | `#63666c`            | Notes on paper (5.7:1)                                      |
| `--quiet-night` | `#9b9ea4`            | Notes on the footer (6.3:1)                                 |
| `--dim`         | `#a4a6ab`            | The other rows of the list while one is shown               |
| `--line`        | ink at 16%           | Hairlines                                                   |
| `--accent`      | `#455ce9`            | **Get in touch**, the preview's View disc, every button's fill |

Each project has its own pale tint behind its picture: Offerava pink, CodeSage green, Crochet lilac, PaperMind sand (`tint` in `src/content.ts`).

`themeColor` in `src/app/layout.tsx` (`#585855`) is the colour along the top of the first screen on a phone, so the browser's bar runs on from it.

## Type

Geist, from the `geist` npm package (self-hosted by `next/font`), at weight 450. Five sizes do all of it: `--size-s` for running text, `--size-m` for statements, `--size-l` for titles and project names, and `--size-hero` for the running name, 15% of the screen's width (30% on phones). Sentence case everywhere. No uppercase labels, no numbering.

## Layout

1. **Hero.** The photo fills the screen: from a wide screen it shows him from the head to the waist, and on a phone his face fills the top. "Located in India" hangs off the left edge with a turning globe, "Freelance Software Engineer" sits right of centre under a ↘, and "Garv Shrivastava —" runs along the foot.
2. **Intro.** One statement of what he builds, and beside it what with, the terms, and a round **About me**.
3. **Recent work.** The four projects in Garv's order: Offerava (his own product, so it leads), CodeSage, Crochet, PaperMind. Each row is one link to the live site, in a new tab. **More on GitHub** below.
4. **I can help you with.** AI products, B2B platforms, fast and dependable backends, each with its proof.
5. **About me.** One paragraph and five facts.
6. **Footer.** "Let's work together", the blue **Get in touch**, the email and a button to copy it, local time in India, socials.

## The photo

Garv's own photo, which reached us at 1254 × 1254 and heavily compressed. All the work on it ran on this machine; the photo was never uploaded anywhere.

- **Enlarged 2×**, to 2508 × 2508: a touch of smoothing to calm the compression blocks, a lanczos resize, then sharpening.
- **The face, hair and collar** are blended at half strength with the same region enlarged by a super-resolution model (Swin2SR, real-world ×4, run locally with transformers.js), for crisp brows and beard. Not around the eyes: there the model traced the lines under them and made them look puffy, so the eyes keep the plain enlargement, and the area under them is softened a little.
- **Graded:** a soft fill light on the face and neck (his face sat at 41% brightness against a background at 89%; now 48%), the bright background rolled off a little, the yellow-green bushes calmed, and a faint vignette.
- **Widened** to 4400 × 2708. Square, it had to be cropped hard on a wide screen, cutting into his head and making him look zoomed in. The background is out of focus, so it is carried on: the strip at each edge, which his arms never reach, is mirrored and stretched outward, the rows at the top likewise upward for room above his hair, and all of it is blurred more the further it is from the photo. Nothing of him is changed or repeated.

`src/assets/garv.jpg` is the result. `src/assets/garv-face.jpg`, for the footer, is the face cropped from the square version.

On screen it covers the first screen, centred on him (`object-position: 50% 30%`). It is drawn wider than the screen on a tall one, so its `sizes` is `max(100vw, 163vh)` (the height times the photo's shape), or phones would fetch a picture a third as wide as they draw it.

Over the photo, a soft shade sits behind the header, the role and the name, and stops above his hair, and the words have a faint shadow: white text measures 4.5:1 or better on the photo behind it, except where the huge name crosses the light shirt on phones.

Phones held upright get `src/assets/garv-phone.jpg` instead: the middle of the same photo, its full height and 0.6 of the height wide, which is all a phone shows of the wide one. That is a quarter of the pixels to fetch and decode (40 KB instead of 96 KB on a typical Android phone), and its `sizes` is `max(100vw, 60vh)`. Every other screen, including a phone on its side, gets the wide photo, and each screen fetches only its own copy.

To change the photo, keep him centred with room above his head, and the face in the top half: the name runs across the lower third. Then cut the phone copy again from the new wide photo: the full height, and the middle 0.6 × the height of its width.

## The work list

- On a wide screen with a mouse, it is a list: big names on the left, what each one is on the right. Point at a row and the others grey out, and a window opens, centred on the pointer, with that project's demo playing on its tint. A blue View disc takes the pointer's place and keeps close to it, while the window trails a little behind and slides from one project to the next. Keyboard focus shows the same row state, without the window.
- Everywhere else (touch screens, tablets, narrow windows) the projects are cards: the picture on its tint, the name, a hairline, what it is. The card most in view plays its demo, one at a time.
- With reduced motion, or when the browser asks to save data, cards don't play by themselves. The list's window still plays the demo you point at, because you asked for it.

The demos are real recordings of the live sites, made with Playwright and encoded with the ffmpeg build Playwright ships, as VP9 WebM with no sound, in `public/work`; the posters, each the video's first frame, are in `src/assets/work`. All four run at 60 frames a second: every frame is drawn on Playwright's fake clock, 1/60 s after the last, with the scrolling, pointer and typing scripted frame by frame, and the last 0.6 s dissolves into the first frame so the loop has no seam. Videos load only once the page has settled and the list is near.

## Motion

- **Hello.** On the first visit in a session, "Hello" turns through Hindi, French, Spanish, Italian, Portuguese, Japanese and German, then the curtain lifts on a curve and the hero rises in. It's CSS only, and it's skipped on later visits in the same session, with reduced motion and without JavaScript.
- **Smooth scroll.** [Lenis](https://lenis.darkroom.engineering) eases the wheel. The page still scrolls natively, so the scrollbar, keys and find-in-page work as usual. Links to a section glide there and move focus to it.
- **The running name** drifts left, speeds up with the scroll, and turns round when you scroll back up. It stops while the hero is off screen.
- **Words** of the section titles rise into place as they come into view.
- **The photo** settles from a slight zoom as the greeting lifts.
- **Round buttons** lean towards the pointer, and fill from the bottom on hover.
- **The footer** rises from under the page; the white edge above it bulges and flattens as it comes up.
- **The menu.** Once the header scrolls away, a round menu button appears top right. It opens a dark panel from the right with the sections and the socials. While it's open, the page holds still, Tab stays inside it, and Escape or a click outside closes it.

Nothing runs on every frame while the page is still (`src/components/Motion.tsx`). The name is a Web Animation, which the browser runs on the graphics card, and scrolling only turns it round or speeds it up. Lenis wakes only while the page scrolls. The footer works from the scroll position Lenis already has, and measures the page only when its size changes: measuring it every frame made phones lay the whole page out again on every frame. Everything here only writes transforms. There is no pause switch on the page; the system's reduced-motion setting is what stops motion.

## Works everywhere

- Reduced motion: no greeting, no smooth scroll, the name stands still, words are in place from the start, and no demo plays by itself.
- No JavaScript: the page is complete, every word is visible, the header shows its links on phones too, and every project still links out.
- Every control is at least 44px, with a visible focus ring. A skip link jumps to the work.
- Nothing scrolls sideways at any width: the curve's overhang is clipped by `main`.

## Preview image

`src/app/opengraph-image.jpg` is a screenshot of the real first screen at 1200 × 630, with the name fitted to the width, the links swapped for the site's address, and nothing moving. It's kept under 300 KB, because WhatsApp skips heavy previews. Take it again whenever the first screen changes.

## A trap in the build

The build's CSS minifier drops a `translate:` that shares a rule with a `transform:`, without a warning. It's why the work list's window once sat with its corner on the pointer. Put the move inside the `transform` instead: `transform: translate(-50%, -50%) scale(1)`.

## Rules that still hold

- No claim without its source. No invented clients, quotes or numbers. Project descriptions come from each project's README and live site.
- The marketplace from Garv's day job stays unnamed, here, on the page and in `public/llms.txt`. Its figures may stay.
- If a section is added, cut one.
