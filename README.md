# Igor Pavkovic — personal blog

A personal blog about building SaaS products and the craft of software engineering. It's a static site built with [Astro](https://astro.build).

## Requirements

- Node.js (a current LTS or newer)
- npm

## Commands

| Command           | What it does                                       |
| ----------------- | -------------------------------------------------- |
| `npm install`     | Install dependencies                               |
| `npm run dev`     | Start the dev server at `http://localhost:4321`    |
| `npm run build`   | Build the static site into `dist/`                 |
| `npm run preview` | Serve the built `dist/` locally                    |
| `npm run check`   | Type-check `.astro` and `.ts` files (`astro check`) |
| `npm test`        | Run all tests: unit, built site and browser        |

The browser tests need Chromium once: `npx playwright install chromium`. To run one group, use `npm run test:unit`, `npm run test:site` or `npm run test:browser`.

## Project layout

```text
src/
├── content/articles/    # Articles, one markdown file each
├── content.config.ts    # The `articles` collection and its front matter schema
├── layouts/             # Page shells (BaseLayout.astro)
├── lib/
│   ├── articles.ts      # The only way pages read Articles
│   └── site.ts          # Site config: identity, links, Experiments and more
└── pages/               # Routes: /, /writing/, /writing/<slug>, 404
tests/                   # Unit, built-site and browser tests, with fixture Articles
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

The build fails if a required field is missing, a value has the wrong type, or a field isn't one of these. Articles are listed newest first by `date`.

## Deployment

`npm run build` produces a fully static site in `dist/`. It will be hosted on Cloudflare Workers; see [ADR 0001](docs/adr/0001-static-site-with-edge-api-on-workers.md).

## License

See [LICENSE](LICENSE).
