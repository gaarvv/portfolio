# Portfolio

Garv Shrivastava’s site: what I build for clients, and the work that proves it. Next.js 16, React 19 and plain CSS, set in Geist, with Lenis for the smooth scroll. There is no 3D, and no canvas.

## Run it

```sh
npm install
npm run dev        # http://localhost:3000
```

Before pushing, run `npm run build`, `npm run lint` and `npm run typecheck`.

## Change the words

All copy lives in [`src/content.ts`](src/content.ts): the hero, the intro, the four projects, the services, About, contact and the menu. Components only lay it out. Keep every number traceable to the résumé or a project’s repo.

Things you may want to set:

- `site.resumeUrl`: put the PDF in `public/` and set the path. The current résumé has a phone number on it, so the site leaves it out.
- `src/lib/portrait.ts`: Garv's photo for the first screen and his face for the footer, from `src/assets/garv.jpg` and `garv-face.jpg`. DESIGN.md says how they were made.
- `site.title` and `site.description`: the title and summary in search results and link previews. Keep them under 60 and 160 characters, or search engines cut them off.
- `public/llms.txt`: a plain-text summary for AI assistants. Update it when the services, projects or contact details change.

## Change a project’s demo

Each project has a muted VP9 WebM at 60 fps in `public/work/<id>.webm` (about 1.4 MB or less each) and a poster in `src/assets/work/<id>.jpg`, which must be the video’s first frame so the switch is seamless. On a wide screen with a mouse the video plays in the window that follows the pointer over the list; on cards, the one most in view plays, and with reduced motion, none plays by itself.

## Search engines

- `src/app/robots.ts` lets every crawler in and points to `src/app/sitemap.ts`, which lists the page and its photo.
- `src/components/StructuredData.tsx` describes Garv, his services and his four products as schema.org JSON-LD, built from `src/content.ts`. Check it at https://validator.schema.org or Google's Rich Results Test after a deploy.
- The canonical address, the sitemap and the structured data all use `src/lib/url.ts`: `SITE_URL` if set, else Vercel's production domain.

## Deploy

On Vercel, import the repo and deploy; no settings are needed. Set `SITE_URL` to the final domain (for example `https://garv.dev`) so canonical and social links point to it.

See [`DESIGN.md`](DESIGN.md) for the idea behind the page, the palette, the type, the motion and how the work list works, and [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) for the licences of the fonts.
