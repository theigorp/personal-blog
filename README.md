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

## Project layout

```text
src/
├── content/posts/       # Articles, one markdown file per post
├── content.config.ts    # The `posts` collection and its front matter schema
├── layouts/             # Page shells (BaseLayout.astro)
├── lib/
│   ├── posts.ts         # Sorting and date helpers for posts
│   └── site.ts          # Site identity: name, role, social links
└── pages/               # Routes: /, /articles, /articles/[slug], 404
public/                  # Static files served as-is (favicon, robots.txt)
```

## Adding a post

Create a markdown file in `src/content/posts/`. The filename becomes the URL exactly as written: `my-post.md` is served at `/articles/my-post`. Use lowercase words separated by hyphens. A `slug:` field in the front matter is ignored.

Every post needs this front matter:

```markdown
---
title: The case for a boring tech stack
date: 2026-09-14
excerpt: One or two sentences shown in article lists.
tags: [Engineering, SaaS]
---

The post body, in markdown.
```

The build fails if a field is missing or has the wrong type. Posts are listed newest first by `date`.

## Deployment

`npm run build` produces a fully static site in `dist/`. You can deploy it to any static host, for example Cloudflare Pages, Netlify, Vercel or GitHub Pages.

## License

See [LICENSE](LICENSE).
