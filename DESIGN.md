# Design

The page sells one thing: Garv builds AI products and B2B platforms, and every claim on the page can be checked. The idea running through it is “exactly once”: payouts that run once, jobs that run once, answers that cite their source. The design follows from that. It shows the proof, adds no ornament, and has one accent.

## Palette

One ground, one ink, one accent. Both schemes are designed; neither is an inversion.

| Token       | Light                  | Dark                     | Use                                      |
| ----------- | ---------------------- | ------------------------ | ---------------------------------------- |
| `--paper`   | `#f4f4f0`              | `#121316`                | Page ground                              |
| `--plate`   | `#e7e7e1`              | `#1c1d22`                | Behind screenshots only                  |
| `--ink`     | `#17181c`              | `#ecece7`                | Text, the nav action, the footer ground  |
| `--ink-2`   | `#565a63`              | `#aeb1b8`                | Secondary text                           |
| `--mark`    | `#ffe14d`              | `#ffe14d`                | Highlighter yellow (see the rule below)  |
| `--on-mark` | `#17181c`              | `#121316`                | Text on yellow                           |
| `--rule`    | `rgb(23 24 28 / 0.16)` | `rgb(236 236 231 / 0.16)` | Lines in the real table and build list   |

Yellow appears in two places only: the main button (“Email me about a project”) and the one highlighted result in the Work table (“0 duplicate payouts”). Don’t add a third.

## Type

One family: Schibsted Grotesk (variable, 400–900) through `next/font`. Five sizes, all tokens:

- `--size-display` for the name and PaperMind’s typed reply: weight 800, leading 0.9, tracking −0.045em
- `--size-h2` for section headings: weight 800, tracking −0.03em
- `--size-lead` for intros and item names (h3)
- `--size-body` at 18px, leading 1.55
- `--size-small` for captions and stack lines

Copy is left-aligned with lines of 45–75 characters. Use curly quotes, the … character, and a non-breaking space between a number and its unit (`\u00a0` in `src/content.ts`).

## Layout

- One 12-column grid with equal outer margins (16–32px) and a 86rem maximum.
- Sections sit `--section` apart (104–176px). The spacing is a margin, so anchor links land on headings.
- Neighbouring sections never share a layout:
  - Hero: the name at full width.
  - Services: a sticky heading on the left, the list on the right.
  - Work: a real table.
  - Offerava: screenshots.
  - PaperMind: one sentence at display size.
  - Smaller builds: rows.
  - About: prose beside a facts list.
  - Contact: the page’s only inverted block.
- Corners are square throughout. Screenshots sit on `--plate`. Buttons are flat.

## Motion

- The hero rises in once on load: 80ms steps, 24px, CSS only.
- The signature move is PaperMind’s refusal, which types itself out the first time it scrolls into view (`TypedReply`, adapted from React Bits’ TextType without GSAP).
- Everything is visible without JavaScript and with reduced motion. Only transform and opacity animate.

## Don’t

These are the house rules this page was built to.

- No eyebrows, pill badges, emoji icons, or 01/02/03 numbering.
- No gradients, resting shadows, glows or glass.
- No cards, bento grids or fake dashboards.
- No monospace outside code. No “→” on links.
- No headline longer than two lines at any width.
- No claim without its source on the page. No invented clients, quotes or numbers.
