# Igor Pavkovic — personal blog

A personal blog about building SaaS products and the craft of software engineering. It's a static site built with [Astro](https://astro.build).

## Requirements

- Node.js 26 (the version in `.nvmrc`, also used by CI and Cloudflare)
- npm

## Commands

| Command           | What it does                                       |
| ----------------- | -------------------------------------------------- |
| `npm install`     | Install dependencies                               |
| `npm run dev`     | Start the dev server at `http://localhost:4321`    |
| `npm run build`   | Build the static site into `dist/`                 |
| `npm run preview` | Serve the built `dist/` locally                    |
| `npm run preview:worker` | Build, then serve the site in the Cloudflare Workers runtime |
| `npm run check`   | Type-check `.astro` and `.ts` files (`astro check`) |
| `npm test`        | Run all tests: unit, built site, Worker and browser        |

The browser tests need Chromium once: `npx playwright install chromium`. To run one group, use `npm run test:unit`, `npm run test:site`, `npm run test:worker` or `npm run test:browser`.

## Project layout

```text
src/
├── components/          # Header, footer, Lamp cord, Theme script
├── content/articles/    # Articles, one markdown file each
├── content.config.ts    # The `articles` collection and its front matter schema
├── layouts/             # Page shells (BaseLayout.astro)
├── lib/
│   ├── articles.ts      # The only way pages read Articles
│   ├── site.ts          # Site config: identity, links, Experiments and more
│   ├── current-page.ts  # Marks links to the page they are on
│   ├── theme.ts         # The current Theme, and storing the reader's choice
│   └── pull-chain-sound.ts # The Lamp cord's click
├── pages/               # Routes: /, /writing/, /writing/<slug>, 404, 500
├── styles/global.css    # Colours, fonts and base styles for both Themes
└── worker/              # The Cloudflare Worker: answers /api/* only
tests/                   # Unit, built-site, Worker and browser tests, with fixture Articles
docs/                    # Decisions (adr), design snapshot, agent instructions
public/                  # Static files served as-is (favicon, robots.txt)
```

## Adding an Article

Create a markdown file in `src/content/articles/`. The filename becomes the URL exactly as written: `my-article.md` is served at `/writing/my-article`. Use lowercase words separated by hyphens.

```markdown
---
title: The case for a boring tech stack
date: 2026-09-14
excerpt: One or two sentences shown in search results and article lists.
tags: [Engineering, SaaS]
updated: 2026-10-01
draft: true
---

The body, in markdown.
```

Write dates as `YYYY-MM-DD`, without quotes. `updated` and `draft` are optional. An Article with `draft: true` shows up in `npm run dev` but is left out of `npm run build`.

The build fails if a required field is missing, a value has the wrong type, a date doesn't exist (such as `2026-02-30`), or a field isn't one of these. It also fails if `NODE_ENV` is set to anything but `production`, because that build would include drafts. Articles are listed newest first by `date`.

## Deployment

The site runs on Cloudflare Workers, configured in `wrangler.jsonc`. `npm run build` produces static files in `dist/`, which are served without running any code; only `/api/*` reaches the Worker in `src/worker/`. If the Worker fails, a browser gets the 500 page and other clients get a JSON error. See [ADR 0001](docs/adr/0001-static-site-with-edge-api-on-workers.md).

Cloudflare Workers Builds deploys `master` to production and gives every pull request a preview URL. To deploy by hand, run `npm run build`, then `npx wrangler deploy`.

Previews use only what is in the `previews` block of `wrangler.jsonc`, so a new binding has to be added there too.

## License

See [LICENSE](LICENSE).
