# Cookieless analytics (Umami Cloud) and no consent banner

The site deliberately has no cookie consent banner. That is only valid while nothing on the site sets non-essential cookies or sends visitor data to third parties without need, so: analytics is Umami Cloud (cookieless, no personal data), fonts are self-hosted rather than loaded from Google Fonts, and there is no Google Analytics, ad pixel or other tracker. Browser storage is limited to the reader's own choices (theme) and session-scoped UI state (the End nudge has been shown). Cloudflare Web Analytics was rejected because it has no engagement time or custom events; GA4 and PostHog because they rely on cookies.

## Consequences

- Adding any third-party script, embed or font CDN must be checked against this decision first; a single tracker brings the banner back.
- What is collected is disclosed on the `/privacy` page instead.
