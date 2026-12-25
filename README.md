# Portfolio

Garv Shrivastava’s site: what I build for clients, and the work that proves it. Next.js 16, React 19 and plain CSS. The liquid metal behind the dark sections is one WebGL shader written for this site, with no 3D or animation library.

## Run it

```sh
npm install
npm run dev        # http://localhost:3000
```

Before pushing, run `npm run build`, `npm run lint` and `npm run typecheck`.

## Change the words

All copy lives in [`src/content.ts`](src/content.ts): the hero, the three projects, About and contact. Components only lay it out. Keep every number traceable to the résumé or a project’s repo.

Things you may want to set:

- `site.resumeUrl`: put the PDF in `public/` and set the path. The current résumé has a phone number on it, so the site leaves it out.
- `papermind.url`: set this once PaperMind’s public address is confirmed, and an “Open PaperMind” link appears.
- `public/llms.txt`: a plain-text summary for AI assistants. Update it when the services or contact details change.

## Deploy

On Vercel, import the repo and deploy; no settings are needed. Set `SITE_URL` to the final domain (for example `https://garv.dev`) so canonical and social links point to it.

See [`DESIGN.md`](DESIGN.md) for the idea behind the page, the palette, the type and how the liquid metal works, and [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) for the font licences.
