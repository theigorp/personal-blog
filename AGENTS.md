## Project rules

- Static Astro site (no adapter, no UI framework yet). Use npm only.
- Articles are markdown files with front matter in `src/content/posts/`, loaded at build time by the `posts` content collection in `src/content.config.ts`, which validates the front matter — no database, because the owner sends posts via chat and they are added as files.
- Site identity (name, role, social links) lives in `src/lib/site.ts` so header, footer, and pages stay in sync.

## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues on `theigorp/personal-blog` via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default triage labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
