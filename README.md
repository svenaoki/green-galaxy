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

The site is deployed to GitHub Pages at <https://svenaoki.github.io/green-galaxy/>. This is why `base: "/green-galaxy"` is set in `astro.config.mjs` — GitHub Pages project sites are served from a subpath, and the terminal's JS/CSS assets need that prefix to load.

To serve the site at the root of a custom domain like `svenschilke.com` instead:

1. Configure the custom domain in the repository's GitHub Pages settings and point the domain's DNS at GitHub Pages.
2. Add `public/CNAME` containing the domain.
3. Remove `base` from `astro.config.mjs` and set `site` to `https://svenschilke.com`.
4. Update `site.url` and `ogImage` in `src/data/site.ts`.

The prompt and boot banner can keep saying `svenschilke.com` even while the site is served from the github.io URL.
