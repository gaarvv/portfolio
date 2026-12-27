# Third-party notices

## Typefaces

Both are licensed under the SIL Open Font License 1.1.

- **Geist**, Copyright (c) 2023 Vercel, in collaboration with basement.studio. All the text on the site is set in it, from the `geist` npm package. Licence: `node_modules/geist/LICENSE.txt`.
- **Rozha One**, Copyright (c) 2014 Indian Type Foundry. Licence: [`src/fonts/OFL-RozhaOne.txt`](src/fonts/OFL-RozhaOne.txt). Only one outline is used: the G in the favicon, `src/app/icon.svg`.

## React Bits

The light behind the page, `src/components/bits/LightPillar.tsx`, `LightPillar.css` and `light-pillar/`, is Light Pillar from [React Bits](https://reactbits.dev) by David Haz, copied from https://reactbits.dev/r/LightPillar-TS-CSS.json and used as part of this website. Its props, shaders and drawing are as published. It was changed to draw in a Web Worker where the browser can, to compile its shaders without holding up the page, and not to start where WebGL would run only in software, and three props were added: `x` to move it across the screen, `power` to dim it, and `scrollRush` to turn it faster while the page scrolls. Its licence, from https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md:

```text
MIT + Commons Clause License Condition v1.0

Copyright (c) 2026 David Haz

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, and distribute the Software as part of an application, website, or product, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

## Commons Clause Restriction

You may use this Software, including for any commercial purpose, so long as you do not sell, sublicense, or redistribute the components themselves-whether alone, in a bundle, or as a ported version.

The same restriction covers the React Bits tools (Background Studio, Texture Lab, Shape Magic, Center Stage, Sound Lab and any tools added later) and the sounds in the sound library. You may not sell, sublicense, or redistribute the tools or the sounds themselves, or offer the tools or a substantially similar copy of them as a hosted service-whether alone, in a bundle, or as a ported version.

What you make with the tools is yours to use. You can use exported code, images, videos, and audio files in any personal or commercial application, website, or product, including paid ones. You may not sell or redistribute the exports on their own, either individually or as the product itself, such as a sound, texture, background, or template pack.

## No Warranty

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## npm packages

The site also bundles open-source packages, including Vercel Web Analytics (`@vercel/analytics`, MIT). Their licence texts ship inside each package under `node_modules/`.

## Project demos

The videos in `public/work` and their posters in `src/assets/work` are recordings of Garv's own live sites: Offerava, CodeSage, Crochet and PaperMind.
