# svenschilke.com

Personal site of Sven Schilke — Data Science Architect, PhD — built with [Astro](https://astro.build). An editorial, monochrome portfolio with hand-drawn illustrations, a vector-field hero, a draggable Voronoi background, and a project sampler.

## Pages

| Route             | Description                                                       |
| :---------------- | ----------------------------------------------------------------- |
| `/`               | Hero with animated vector field and selected work (6 projects)    |
| `/about`          | About, quick facts, experience, education, and toolkit            |
| `/projects/<slug>` | Case study for each role, with context, contributions, and outcome |
| `/404`            | Not-found page                                                    |

## Project structure

```text
/
├── public/
│   ├── brand/                   # logo, bullet, diamond, portrait, illustration SVGs
│   ├── fonts/                   # Newsreader + DM Mono (self-hosted)
│   ├── social/og-default.svg
│   ├── work/                    # generated case-study posters (SVG)
│   └── favicon.svg
├── src
│   ├── components/site/         # SEO, Logo, SiteHeader, SiteFooter, Sampler, VectorField, VoronoiBackground
│   ├── data
│   │   ├── resume.data.ts       # single source of truth for CV content
│   │   ├── site.ts              # site metadata
│   │   └── social-links.ts
│   ├── layouts/BaseLayout.astro
│   ├── pages
│   │   ├── index.astro
│   │   ├── about.astro
│   │   ├── projects/[slug].astro
│   │   └── 404.astro
│   ├── scripts
│   │   ├── noise.ts             # Perlin noise for the vector fields
│   │   ├── vector-field.ts      # canvas vector-field animation (hero + footer)
│   │   ├── voronoi-bg.ts        # fixed canvas Voronoi background with drag physics
│   │   └── site.ts              # footer sizing, logo scroll, page transitions, sampler
│   └── styles/global.css
└── package.json
```

All CV content lives in `src/data/resume.data.ts`. Each experience entry needs a unique `slug`, which becomes its route under `/projects/`.

## Commands

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run check`           | Type-check the project                           |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro check`              |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## Deployment

The site is deployed with GitHub Actions (`withastro/action`) to GitHub Pages at <https://svenschilke.com>.

This repo uses a custom GitHub Actions workflow, so GitHub Pages ignores any `CNAME` file. The custom domain is configured in the repository under Settings → Pages, and DNS points the apex domain at GitHub Pages (`A` records `185.199.108.153`–`185.199.111.153`, `www` CNAME → `svenaoki.github.io`).

Because the site is served from the domain root, `astro.config.mjs` sets `site: "https://svenschilke.com"` and has no `base`. Keep `site.url` and `ogImage` in `src/data/site.ts` in sync with this.

If you ever need to deploy to the github.io project URL again instead, set `base: "/green-galaxy"` and `site: "https://svenaoki.github.io"` in `astro.config.mjs`, then update `site.url` and `ogImage` in `src/data/site.ts` accordingly.
