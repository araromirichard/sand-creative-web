# Sand Creative — Web

Next.js (App Router, TypeScript) front-end for the Sand Creative website.
Design direction: **"Editorial Gallery"** — warm paper, Libre Caslon Display +
Archivo, broken grid, full-bleed imagery, film grain, one electric-blue accent.

## Stack

| Concern       | Choice                                             |
| ------------- | ------------------------------------------------- |
| Framework     | Next.js 15 App Router, React 19, server components |
| Styling       | **SCSS Modules + BEM** (`*.module.scss`), no Tailwind |
| Motion        | `motion` (Framer Motion) + `lenis` smooth scroll  |
| Fonts         | `next/font` — Libre Caslon Display / Text, Archivo |
| Data          | Fetches the Express API (`API_URL`) with ISR       |
| Host          | Vercel                                             |

## Local setup

```bash
cp .env.example .env.local     # point API_URL / NEXT_PUBLIC_API_URL at the API
npm install
npm run dev                    # http://localhost:3000
```

The API (`../sand-creative-api`) must be running for content to load; pages
degrade to empty states if it is unreachable.

## Structure

```
src/
  app/
    layout.tsx            fonts, metadata, providers (smooth scroll, enquiry modal)
    page.tsx              Home
    work/                 all projects + /work/[category] discipline pages
    projects/[slug]/      project case study
    about/  contact/  promotions/
    robots.ts  sitemap.ts
  components/
    site/                header, footer, wordmark, grain, enquiry modal, media, marquee
    home/                hero, selected-work, capabilities, promo strip, clients
    work/                filter bar, project tile, work grid
    motion/              Reveal, TextReveal
    ui/                   Cta
  lib/                   api client, types, formatters
  styles/_theme.scss     SCSS mixins/breakpoints (`@use "theme" as *`)
```

## Styling conventions

- One BEM **block per file**, block name = component in kebab-case.
- `block__element--modifier`; modifiers sit alongside the base class.
- `@use "theme" as *;` at the top of every module for `below()/from()/kicker()` etc.
- Runtime tokens are CSS custom properties in `app/globals.scss` `:root`.
- No inline styles except genuinely dynamic values (parallax transforms, grid spans).

## Deploy (Vercel)

Import the repo in Vercel. Set env vars:

| Var                     | Example                          |
| ----------------------- | -------------------------------- |
| `API_URL`               | `https://sand-creative-api.onrender.com` |
| `NEXT_PUBLIC_API_URL`   | same as above                    |
| `NEXT_PUBLIC_SITE_URL`  | `https://sandcreative.com`       |

`next.config.ts` rewrites `/api/*` to `API_URL` so the browser (enquiry form)
stays same-origin.
