# Static pages on Cloudflare Workers, with code only under /api

Every page is prerendered by Astro and served as a static asset from Cloudflare Workers. The only server code is a small Worker handling `/api/*` (view counts, which need somewhere to keep a total). We chose this over a fully static build (no place to count views) and over Astro SSR for the whole site (slower pages and more moving parts for a site that is almost entirely static content).

## Consequences

- No page depends on the Worker: if `/api` fails, pages still render and features that need it (view counts) hide themselves.
- The 500 page is a self-contained static file, because there is no app server that renders pages.
- View counts come from our own counter in Cloudflare D1, not from Umami, whose free plan has no API access and keeps only 6 months of data. The counter stores a total per article and nothing about readers. The two numbers will differ.
