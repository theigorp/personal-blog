## Project rules

- Static Astro site (no adapter, no UI framework yet). Use npm only.
- Articles are markdown files with front matter in `src/content/articles/`, loaded at build time by the `articles` content collection in `src/content.config.ts`, which validates the front matter — no database, because the owner sends Articles via chat and they are added as files.
- Pages read Articles only through `src/lib/articles.ts`, never through `astro:content`, because that module is what keeps drafts out of production.
- Everything that changes about the owner or the site (identity, links, Currently values, Projects, CV, Experiments, thresholds) lives in `src/lib/site.ts` so header, footer, and pages stay in sync.
- Colours and font stacks are CSS custom properties in `src/styles/global.css`, each colour a `light-dark()` pair. Pages use those, never raw values. Reduced motion is handled there too. The exception to both is `500.astro`, which can't load that file. Scripts that animate must check for reduced motion themselves.
- The design to build from is in `docs/design/`: start with its `README.md`. It is a reference snapshot, so don't edit or import it. Where it disagrees with spec issue #1, the spec wins.
- The Worker (`src/worker/`) runs only for `/api/*`. Endpoints go in the function passed to `createWorker`, which turns unknown paths and thrown errors into the 404 and 500 answers.
- `src/pages/500.astro` must build to one self-contained file: no layout, stylesheet, imported script, image or web font.
- Tests: `npm run test:unit` (content module), `npm run test:site` (output of a production build), `npm run test:worker` (the built site in the Workers runtime), `npm run test:browser` (Playwright). They use the fixture Articles in `tests/fixtures/`, not the real ones.

## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues on `theigorp/personal-blog` via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default triage labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
