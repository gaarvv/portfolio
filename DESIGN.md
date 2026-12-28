# Design

The page sells one thing: Garv builds AI products and B2B platforms, and ships them. The proof is four live products you can watch running and open, plus the figures from his day job.

How it got here, in December 2026: a black-and-yellow version felt average and too long, a green-and-pink one ugly, and a liquid-metal one (chrome, then aluminium) "pathetic". Particles in 3D, a pillar of light from React Bits and then the same light run through the whole page followed; the light was found too laggy and removed. An x-ray lens that showed the code beneath each part of the page "looks bad", and it was set aside (it is in `git stash`). On 28 December Garv asked for ten award-winning portfolios to choose from, and chose Dennis Snellenberg's ([dennissnellenberg.com](https://dennissnellenberg.com), Awwwards Site of the Day on 4 April 2022): "premium and professional and smooth".

This site follows that one's layout and motion: the big running name over a portrait, the list of work with a preview that follows the pointer, round buttons that lean towards the pointer, the curved edge that flattens into the footer, the greeting in several languages. The words, the projects, the pictures and the code are Garv's own. None of Dennis Snellenberg's text, images or code is used.

## The idea

A grey first screen with Garv's photo and his name running across it, then white pages of quiet type, so the four demos are the brightest things below the fold. One colour, a blue, marks the one action: get in touch. Nothing is drawn with WebGL, and there is no canvas.

## Palette

| Token           | Value                | Use                                                         |
| --------------- | -------------------- | ----------------------------------------------------------- |
| `--stage`       | `#727677`            | The first screen behind the photo; white type on it is 4.6:1 |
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

When Garv's photo is in, match `--stage` and `themeColor` in `src/app/layout.tsx` to the wall behind him, and keep white type on it at 4.5:1 or better.

## Type

Geist, from the `geist` npm package (self-hosted by `next/font`), at weight 450. Five sizes do all of it: `--size-s` for running text, `--size-m` for statements, `--size-l` for titles and project names, and `--size-hero` for the running name, 15% of the screen's width (30% on phones). Sentence case everywhere. No uppercase labels, no numbering.

## Layout

1. **Hero.** The photo fills the screen (it's in `src/lib/portrait.ts`; until it's added the grey stands alone). "Located in India" hangs off the left edge with a turning globe, "Freelance Software Engineer" sits right of centre under a ↘, and "Garv Shrivastava —" runs along the foot.
2. **Intro.** One statement of what he builds, and beside it what with, the terms, and a round **About me**.
3. **Recent work.** The four projects in Garv's order: Offerava (his own product, so it leads), CodeSage, Crochet, PaperMind. Each row is one link to the live site, in a new tab. **More on GitHub** below.
4. **I can help you with.** AI products, B2B platforms, fast and dependable backends, each with its proof.
5. **About me.** One paragraph and five facts.
6. **Footer.** "Let's work together", the blue **Get in touch**, the email and a button to copy it, local time in India, socials.

## The work list

- On a wide screen with a mouse, it is a list: big names on the left, what each one is on the right. Point at a row and the others grey out, and a window opens at the pointer with that project's demo playing on its tint, a blue View disc on top. The window and the disc follow the pointer with a little lag, and slide from one project to the next. Keyboard focus shows the same row state, without the window.
- Everywhere else (touch screens, tablets, narrow windows) the projects are cards: the picture on its tint, the name, a hairline, what it is. The card most in view plays its demo, one at a time.
- With motion paused or reduced, or when the browser asks to save data, cards don't play by themselves. The list's window still plays the demo you point at, because you asked for it.

The demos are real recordings of the live sites, made with Playwright and encoded with the ffmpeg build Playwright ships, as VP9 WebM with no sound, in `public/work`; the posters, each the video's first frame, are in `src/assets/work`. All four run at 60 frames a second: every frame is drawn on Playwright's fake clock, 1/60 s after the last, with the scrolling, pointer and typing scripted frame by frame, and the last 0.6 s dissolves into the first frame so the loop has no seam. Videos load only once the page has settled and the list is near.

## Motion

- **Hello.** On the first visit in a session, "Hello" turns through Hindi, French, Spanish, Italian, Portuguese, Japanese and German, then the curtain lifts on a curve and the hero rises in. It's CSS only, and it's skipped on later visits in the same session, with motion paused, with reduced motion and without JavaScript.
- **Smooth scroll.** [Lenis](https://lenis.darkroom.engineering) eases the wheel. The page still scrolls natively, so the scrollbar, keys and find-in-page work as usual. Links to a section glide there and move focus to it.
- **The running name** drifts left, speeds up with the scroll, and turns round when you scroll back up. It stops while the hero is off screen.
- **Words** of the section titles rise into place as they come into view.
- **Round buttons** lean towards the pointer, and fill from the bottom on hover.
- **The footer** rises from under the page; the white edge above it bulges and flattens as it comes up.
- **The menu.** Once the header scrolls away, a round menu button appears top right. It opens a dark panel from the right with the sections and the socials. While it's open, the page holds still, Tab stays inside it, and Escape or a click outside closes it.

One `requestAnimationFrame` loop in `src/components/Motion.tsx` runs Lenis, the name and the footer, and it only writes transforms. **Pause motion**, beside the work, stops the name and the demos playing by themselves; it is remembered (`src/lib/motion.ts`), and until someone chooses, it follows the system's reduced-motion setting.

## Works everywhere

- Reduced motion: no greeting, no smooth scroll, the name stands still, words are in place from the start, and no demo plays by itself.
- No JavaScript: the page is complete, every word is visible, the header shows its links on phones too, and every project still links out.
- Every control is at least 44px, with a visible focus ring. A skip link jumps to the work.
- Nothing scrolls sideways at any width: the curve's overhang is clipped by `main`.

## Preview image

`src/app/opengraph-image.jpg` is 1200 × 630 and kept under 300 KB, because WhatsApp skips heavy previews. Take it again when Garv's photo is in, and whenever the hero changes.

## Rules that still hold

- No claim without its source. No invented clients, quotes or numbers. Project descriptions come from each project's README and live site.
- The marketplace from Garv's day job stays unnamed, here, on the page and in `public/llms.txt`. Its figures may stay.
- If a section is added, cut one.
