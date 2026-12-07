# svenschilke.com

An interactive, terminal-style personal site built with [Astro](https://astro.build). The whole site is a single simulated shell: visitors type commands such as `whoami`, `cat cv.md`, and `cd experience` to explore Sven Schilke's intro, CV, and past roles.

## Commands

| Command       | Description                                         |
| :------------ | :-------------------------------------------------- |
| `help`        | List all commands                                   |
| `whoami`      | Quick intro                                         |
| `cat <file>`  | Print a file (`about.md`, `cv.md`, `contact.md`, …) |
| `ls [dir]`    | List files                                          |
| `cd <dir>`    | Change directory                                    |
| `pwd`         | Print working directory                             |
| `cv`          | Shortcut for `cat cv.md`                            |
| `experience`  | Overview of past roles                              |
| `contact`     | Email and LinkedIn                                  |
| `history`     | Previous commands                                   |
| `clear`       | Clear the screen                                    |
| `date`        | Current date and time                               |
| `echo <text>` | Print text                                          |

The shell supports Tab completion, ↑/↓ command history, Ctrl+L to clear, and Ctrl+C to cancel the current line. Easter eggs included.

## 🚀 Project Structure

```text
/
├── public/
│   ├── favicon.svg
│   └── social/
├── src
│   ├── components
│   │   ├── site/SEO.astro
│   │   └── terminal/Terminal.astro
│   ├── data
│   │   ├── resume.data.ts       # single source of truth for CV content
│   │   └── terminal/fs.ts       # virtual filesystem content
│   ├── layouts/BaseLayout.astro
│   ├── lib/terminal/            # command registry, path resolution, completion
│   ├── pages
│   │   ├── index.astro          # the terminal
│   │   └── 404.astro
│   ├── scripts/terminal.ts      # browser terminal behavior
│   └── styles/terminal.css      # amber-on-black theme
└── package.json
```

Update the terminal content in `src/data/terminal/fs.ts` and the CV itself in `src/data/resume.data.ts`. Each experience entry needs a unique `slug`, which becomes its filename under `experience/`.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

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
