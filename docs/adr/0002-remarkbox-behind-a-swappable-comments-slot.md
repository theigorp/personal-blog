# Remarkbox for comments, behind a swappable slot

Comments use Remarkbox: readers comment without an account, confirm their email with an emailed code, and get notified of replies; its CSS can be overridden to match the site. It is embedded only through one Comments component so the provider can be replaced without touching article pages.

## Considered Options

- **Giscus / utterances**: rejected, readers must log in with GitHub.
- **Cusdis**: lighter, but weak reply notifications for commenters.
- **Remark42 / Isso**: good fit, but need a server we would have to run.
- **Build our own on Cloudflare** (Worker + D1 + Turnstile + an email provider): the lowest-friction option for readers and full styling control, but we would own spam, moderation and email delivery. This is the fallback if Remarkbox stops fitting.

## Consequences

- Comments live in an iframe on Remarkbox's servers, so they are not part of the article's HTML and are not indexed with it.
- Comment data is held by Remarkbox; leaving it means exporting or losing old comments.
