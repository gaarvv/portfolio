# Design

The page sells one thing: Garv builds AI products and B2B platforms, and every claim on it can be checked. In December 2026 Garv asked for a bold, immersive look in the spirit of Awwwards portfolios (3D, liquid motion, huge type), so the page now opens on a WebGL scene. The proof rules did not change.

## Palette

Black ground, bone type, one signal yellow.

| Token         | Value                     | Use                                                        |
| ------------- | ------------------------- | ---------------------------------------------------------- |
| `--bg`        | `#000`                    | Page ground                                                |
| `--bg-2`      | `#0d0d12`                 | Project cards, the menu panel                              |
| `--bg-3`      | `#16161d`                 | Behind screenshots                                         |
| `--text`      | `#f2f1ec`                 | Text                                                       |
| `--muted`     | `#a3a3ad`                 | Secondary text                                             |
| `--accent`    | `#ffe14d`                 | Main buttons, the highlighted result, the intro, the menu sweep |
| `--on-accent` | `#0b0b0e`                 | Text on yellow                                             |
| `--line`      | `rgb(255 255 255 / 0.14)` | Rules                                                      |

The liquid adds ultramarine and bone inks, and only inside the WebGL scene. Don't bring a second accent into the HTML.

## Type

One family: Archivo through `next/font`, variable in weight (100–900) and width (62–125). Width is a design axis:

- The hero name is set wide on desktop (wdth 125) and condensed on upright phones (wdth 78), and it widens on load. It is fitted to its column with container units (`--fit` in `globals.css`), with kerning for VA, AV and TA added by hand (`KERNING` in `Hero.tsx`), because the letters are split for the animation.
- Headings are uppercase, weight 800, at widths 112–125.
- Body is 1.0625rem; intros use `--size-lead`.
- Long single words (MARKETPLACES, PAPERMIND) are capped with `cqi` units, so they never push a column wider than the screen.

Copy is left-aligned. Use curly quotes and a non-breaking space between a number and its unit (`\u00a0` in `src/content.ts`).

## The scene

One three.js renderer draws two things, in one canvas fixed behind the page:

- `src/lib/fluid.ts` is a GPU stable-fluids simulation (curl, vorticity, pressure, advection). Its dye is drawn as a glossy height field with a highlight.
- `src/components/ParticleScene.tsx` draws 15,000 particles (6,500 on small screens). They re-form into a new shape for each section (`src/lib/shapes.ts`) and are carried by the fluid's velocity, so they swirl when the liquid moves.

The pointer stirs the liquid, a tap splashes it, scrolling drags it, each new section sends a ripple through it, and the hero and contact keep a slow current going. The fluid sleeps 7 seconds after the last stir. The pixel ratio is capped at 1.5. With reduced motion the scene draws one still frame and skips the fluid.

## Layout

The sections run in this order. Each one has a `data-stage` that the scene follows.

1. Hero: the name at full width. On upright phones the shape sits above it.
2. Statement: one sentence that lights up word by word as you scroll.
3. Services: pinned, one service at a time, with a progress bar.
4. Work: four metrics, then a problem, change and result table for each product.
5. Projects: a horizontal pinned gallery of 3D-tilted cards on screens at least 64rem wide and 40rem tall; a stacked list everywhere else.
6. About: prose, facts, skills, and a band of skill names that moves with the scroll.
7. Contact.

## Motion

- Intro: once per session, yellow liquid fills the screen with a counter, then drains. It lasts 2.6 seconds at most and is skipped with reduced motion.
- Hero: the letters rise and the name widens.
- Headings rise out of a mask, statement words light up, and the counters count once.
- Smooth scrolling comes from Lenis. In-page links are handled so they land on the right pinned card.
- Cursor: a ring that stretches like a drop of liquid (fine pointers only).
- Images ripple through an SVG displacement filter when they first appear and when hovered.
- Small-screen menu: a yellow sweep, then the panel, then the links rising with a tilt. Adapted from React Bits' Staggered Menu, in CSS only.
- PaperMind's refusal types itself out. Adapted from React Bits' TextType, without GSAP.

Only transform, opacity and filter animate. With reduced motion everything is still and visible.

## Works on every screen

- Content is never hidden without JavaScript. Classes on `<html>` (`js`, `is-loading`, `is-ready`, `is-still`) gate every hidden-until-animated state.
- Checked at 320, 360 and 393 wide (upright and on its side), 768, 1024, 1280×720, 1440 and 1920, with touch emulation on the phones: no sideways scrolling, and every control is at least 44px.
- Heights use `svh` and `lvh` with `vh` fallbacks. Safe-area insets work with `viewport-fit=cover`.

## Caching

- `/` is prerendered at build time, so Vercel serves it from its CDN and refreshes it on each deploy.
- JS (three.js included), CSS and fonts get content-hashed names under `/_next/static` and are served as `immutable` for a year. three.js loads after the page, in its own chunk.
- three.js is bundled, not loaded from a public CDN. Browsers keep a separate cache per site, so a shared CDN copy would not be reused, and another origin costs another connection.
- `llms.txt` gets a short browser cache and a longer CDN cache (see `next.config.ts`).

## Rules that still hold

- No claim without its source on the page. No invented clients, quotes or numbers.
- No eyebrows, pill badges, emoji icons or decorative numbering. The services counter is the one exception, because it marks your place in a real sequence.
- No glass and no resting shadows.
- One accent colour.
