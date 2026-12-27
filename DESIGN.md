# Design

The page sells one thing: Garv builds AI products and B2B platforms, and ships them. The proof is four live products you can watch running and open, plus the figures from his day job.

How it got here, in December 2026: a black-and-yellow version felt average and too long, a green-and-pink one ugly, and a liquid-metal one (chrome, then aluminium) "pathetic". Garv asked for no metal at all, but something futuristic, techy and premium in the way Awwwards and Dribbble sites are. A dot-matrix sketch was rejected. Particles in real 3D were approved, with every section dark and a modern typeface. He then asked for the page to stop centring on the payout demo, and to show his products instead, with a demo on hover and a link on click. Later that month the particle G in the hero was called "absolutely pathetic", and three more particle figures were turned down too. The hero then got a pillar of light from React Bits, the demos began to play as soon as they come into view, and the projects sit on a rail that slides sideways as you scroll. After that he asked for the rail on phones too, for the pause button to leave the header, and for the site to be faster. Then he asked for the hero's light to run through the whole page, with the particle terrain gone, and for new, very smooth demos of Offerava and CodeSage. On 28 December he found the page-wide light too laggy and asked for something unique that doesn't lean on graphics, so the light was removed. He chose an x-ray lens to replace it: the pointer shows the code that runs underneath each part of the page.

## The idea

Quiet type on black, so the four demos are the brightest things on the page. Nothing is drawn with WebGL: the page has no canvas at all.

## Palette

| Token        | Value                      | Use                                                      |
| ------------ | -------------------------- | -------------------------------------------------------- |
| `--black`    | `#05060a`                  | The ground, and the ink on light buttons                 |
| `--pearl`    | `#eef1f8`                  | The ink, and light buttons                               |
| `--panel`    | `#0b0d15`                  | About's ground, one step up                              |
| `--quiet`    | `#9aa1b3`                  | Running text, captions, stacks                           |
| `--hair`     | pearl at 12%               | Hairlines, the demo frames and the rail's progress bar   |
| `--light-1`  | `#2a3cff`                  | The chart's slow bar, and selection                      |
| `--light-2`  | `#8db4ff`                  | Each project's kind                                      |
| `--light-3`  | `#ffffff`                  | The chart's fast bar                                     |

## Type

Geist, from the `geist` npm package (self-hosted by `next/font`), in weights 400 to 600. Headings are tight: −0.045em in the hero, −0.06em for the big section titles. Sentence case everywhere. No uppercase labels, no numbering, no pill badges. Borders are 1px, corners square.

## Layout

1. Hero: who, one line of proof, **See the work** and **GitHub**. The words sit left of an empty column on wide screens and on phones held sideways, and at the foot of the first screen otherwise.
2. Work: "Built, shipped, live." and four cards, in Garv's order: Offerava (his own product, so it leads), CodeSage, Crochet, PaperMind. Wherever a whole card fits on the screen, phones included, the section pins and the cards slide past sideways as you scroll, one to a screen with the next peeking in, and a bar along the bottom shows how far along you are. The page checks the fit by measuring the cards, so it holds for any screen and text size: phones from about 620 px tall, tablets held upright, laptops from 1280 × 600. On phones the demo sits above the words. Where the cards don't fit (a phone held sideways, a short window), with reduced motion and without JavaScript, they sit in a grid: on wide screens the first and last take the full width with the words beside the demo, mirrored, and the two between share a row.
3. The B2B marketplace from his day job, shown by two response times drawn to scale, with the escrow figures in its text. It isn't named, at his request.
4. About: one sentence and six facts.
5. Contact: one action, an email.

## The project cards

Each card is a poster, a demo video, and the words. The whole card is one link to the live site, opening in a new tab, and the live address is printed on it so you know where it goes. **Code on GitHub** sits above that link, so it can be clicked on its own.

- A demo starts from the beginning as soon as a quarter of it is in view, and stops and rewinds when it leaves, so on the rail one demo plays at a time. Once the page has loaded, a card a little way off starts loading its video, so it plays at once; not on a slow connection, where it would compete with what's on screen.
- With motion paused or reduced, or when the browser asks to save data, a demo plays only while the pointer is over its card or the card has keyboard focus.
- The poster is the video's first frame, so the switch is invisible. Where WebM can't play, the poster simply stays.

The demos are real recordings of the live sites, made with Playwright and encoded with the ffmpeg build Playwright ships, as VP9 WebM with no sound. They live in `public/work`, the posters in `src/assets/work`. Each tour shows the product doing its job: Offerava looking up a company's H-1B record and stamping it on the page, then a résumé's score before and after a rewrite; CodeSage's first level being solved until the train arrives; Crochet's shop; and PaperMind answering a question with the source lines highlighted.

Offerava's and CodeSage's are drawn one frame at a time, so they run at an even 60 frames a second: the site runs on Playwright's fake clock, every CSS animation is paused and stepped by hand, and the scrolling, the pointer and the typing are scripted frame by frame, so each frame is exactly 1/60 s after the last however long it took to capture. A drawn pointer shows where each click lands. The last 0.6 s dissolves into the first frame, so the loop has no seam. They are 1280 × 800, 11.5 and 12.3 seconds, 1.1 and 0.9 MB. Crochet's and PaperMind's are earlier screen recordings at 960 × 600 and 25 frames a second, 0.5 and 0.2 MB. All four come to about 2.8 MB, and each loads only as its card comes near.

## Motion

On load the headline settles in word by word, then the lead and the actions. The entrance is plain CSS, so the words are in the page, faint and soft, from the first paint.

**Pause motion**, beside the projects, stops the demos from playing by themselves and turns into **Play motion**. The setting lives in `src/lib/motion.ts`. It is remembered for the next visit, and until someone chooses, it follows the system's reduced-motion setting. A visitor who paused last time gets no entrance, because the layout's first script marks the page `still` before it paints.

What it costs:

- The stylesheet comes inside the page (`experimental.inlineCss`), so the first paint doesn't wait on a second request.
- The demos wait until the page has loaded and the browser is idle (`src/lib/settled.ts`), and then only the cards near the screen fetch theirs.

## Works everywhere

- Reduced motion: the page starts paused, with **Play motion** beside the projects. Nothing enters, there is no smooth scrolling, the projects sit in the grid instead of the rail, and no demo plays by itself. Hovering a card still plays its demo, because you asked for it.
- No JavaScript: the page is complete, the cards sit in the grid with their posters and still link out, and the pause button is hidden.
- Every control is at least 44px tall, and every one has a visible focus ring. A focused card gets its ring around the whole card, and on the rail, tabbing to a card scrolls the page until that card is in the middle of the screen.

## Preview image

`src/app/opengraph-image.jpg` is a screenshot of the real hero at 1200 × 630, with the navigation, the lead and the actions hidden, and the site's address added at the bottom left. It's kept under 300 KB because WhatsApp skips heavy previews. It still shows the old light, so take it again once the hero's new art is in, and whenever the headline changes.

## Rules that still hold

- No claim without its source. No invented clients, quotes or numbers. Project descriptions come from each project's README and live site.
- The marketplace from Garv's day job stays unnamed, here, on the page and in `public/llms.txt`. Its figures may stay.
- If a section is added, cut one.
