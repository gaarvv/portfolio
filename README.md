# Portfolio

Garv Shrivastava’s site: what I build for clients, and the work that proves it. Next.js 16, React 19 and plain CSS, set in Geist. The pillar of light behind the page is Light Pillar from React Bits, drawn in a Web Worker. There is no 3D or animation library.

## Run it

```sh
npm install
npm run dev        # http://localhost:3000
```

Before pushing, run `npm run build`, `npm run lint` and `npm run typecheck`.

## Change the words

All copy lives in [`src/content.ts`](src/content.ts): the hero, the four projects, the day job, About and contact. Components only lay it out. Keep every number traceable to the résumé or a project’s repo.

Things you may want to set:

- `site.resumeUrl`: put the PDF in `public/` and set the path. The current résumé has a phone number on it, so the site leaves it out.
- `public/llms.txt`: a plain-text summary for AI assistants. Update it when the services, projects or contact details change.

## Change a project’s demo

Each project has a muted VP9 WebM in `public/work/<id>.webm` (1280×800 at 60 fps for Offerava and CodeSage, 960×600 for the others, about 1 MB or less each) and a poster in `src/assets/work/<id>.jpg`, which must be the video’s first frame so the switch is seamless. The card plays the video as soon as it comes into view, and with motion paused or reduced, only on hover or keyboard focus.

## Deploy

On Vercel, import the repo and deploy; no settings are needed. Set `SITE_URL` to the final domain (for example `https://garv.dev`) so canonical and social links point to it.

See [`DESIGN.md`](DESIGN.md) for the idea behind the page, the palette, the type, and how the light, the demos and the project rail work, and [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) for the licences of the fonts and the React Bits component.
