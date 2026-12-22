# Design snapshot

Copy of the "Current design" page of the Claude Design canvas, taken 2026-12-22. Reference only: nothing here is built or imported. Where these notes and spec issue #1 disagree, the spec wins. The contact address is redacted because this repo is public.

Each `.dc.html` file is one board: markup, styles and behaviour of that page. `Main` is Home, `Articles` is the Writing index.

## Canvas notes

### title

Igor Pavkovic — blog redesign (ready for development)

### handoff

HANDOFF — read this first.

SCOPE
• The 'Current design' page is the source of truth. Ignore the 'Snapshot · round 2' page (restore point only).
• Boards: Home, Article, Writing index, About, Projects, 404, 500. Every coloured note next to a board is part of the spec.
• The Tweaks panel is exploration only. Build the defaults, not the alternatives (no font/accent switchers).

FINAL VISUAL CHOICES
• Fonts: Literata (serif: headings, body, post titles), Schibsted Grotesk (UI sans), Nanum Pen Script (handwritten accents only: Currently card values, lamp hint, CV folder label, 500 card), JetBrains Mono (code).
• Light: paper #F8F5EF, card #FFFDF8, ink #1F1B16, muted #686054, rule #E2DACB, accent #2E4A7D, margin/label #A84E38, highlight rgba(240,196,72,.5).
• Dark: paper #191612, card #221E19, ink #ECE4D5, muted #A79C8B, rule #36302A, accent #A9BEE6.

THEME + LAMP
• First visit follows prefers-color-scheme. Pulling the cord (drag down ≥28px, or focus + ↓) toggles it; persist the choice (localStorage) across pages and visits.
• Set the theme in an inline <head> script so there is no flash of the wrong theme.
• Click alone does nothing. The pull-chain sound (Web Audio) plays only on a real pull.

EXPERIMENTS — one flag each in site config, ALL ON at launch
• endNudge: cartwheel character + one random quip at the end of a post (on scroll). Once per page view.
• cvExperiment: CV folder + PDF viewer on About (see the CV viewer spec note).
• projectsPage: Projects nav link + page, auto-hidden while the projects list is empty (max 3).

COMMENTS
• Always render the Comments section: heading, count, and the line 'Found a bug in my logic? Report it here.'
• The provider is undecided. Build it as a swappable slot/component. Until a provider is chosen, show a quiet placeholder in the reserved area.

VIEW COUNTS
• '[n] views' comes from a privacy-friendly analytics tool (e.g. Plausible, Umami or Cloudflare Web Analytics): per-path pageviews fetched server-side and cached (e.g. hourly).
• Keep the API key server-only. If the fetch fails, hide the views item rather than showing 0.

PAGE TRANSITIONS
• See the 'SPEC — Page transitions' note under Home.

ERROR PAGES
• 404: an in-app route.
• 500: a self-contained static HTML file (inline CSS, font fallbacks, no JS dependencies on the app) served by the host when the server fails.

EMAIL
• [contact address] is assembled in JS only after press-and-hold (Enter/Space reveals immediately). It must never appear in SSR/HTML source.

RESPONSIVE
• Boards are 1280px desktop. Below ~760px: single column; Currently card moves under Recent writing; nav stays on one line next to the lamp.
• Lamp drag works with touch. The character scales to ~80%. CV pages go full width.

ACCESSIBILITY
• prefers-reduced-motion turns off every animation (lamp tease, character, folder, 500 card swing, transitions).
• Visible focus styles everywhere; touch targets ≥ 40px.

OWNER WILL SUPPLY (placeholders in brackets on the boards)
• Avatar artwork (replaces the SVG stand-in), About photo, bio copy, Currently values (optional fields in site.ts; hide empty rows), project entries.
• Public CV PDF (no phone or personal email), 'updated [month year]' dates.

REPO RULES
• Posts are markdown in src/content/posts. Site identity lives in src/lib/site.ts.
• Database or schema changes go through Lovable (never hand-edit supabase/migrations).
• Never rewrite pushed git history.

### lamp

Lamp cord (top right): hover and it tugs itself to invite a pull. Clicking does nothing; drag it down to flip the light, with a pull-chain click sound. Keyboard: focus it and press ↓.

### fonts

Fonts: Literata + Schibsted Grotesk chosen. Currently card: each row (working at, building, reading, learning, living in) has its own on/off in the Tweaks panel — in code these become optional fields in site.ts.

### article

Articles are deliberately plain: one 640px column. View count sits in the byline; the comments area is a placeholder for whatever widget we choose.

### index

Topic filter is still live. Titles and dates only, grouped by year.

### nudge

EXPERIMENT — end-of-post character. Near the end he cartwheels in along the bottom edge, lands, and waves, with one random quip. Tweaks › Experiments › endNudge: Off / On scroll / Always (preview). In code it stays an on/off experiment. Swap the drawing for your real avatar later.

### about

Email: press & hold to reveal [contact address], then copy. Footer on Home links here (About#cv). EXPERIMENT — CV folder: hover pulls the sheet out, click opens the viewer. Toggle in Tweaks › Experiments › cvExperiment.

### projects

EXPERIMENT — Projects page. Nav link shows only while Tweaks › Experiments › projectsPage is on (in code: hidden when the projects list in site.ts is empty). Max 3 text rows: name, year, one line, live domain ↗ with a pulsing 'live' dot, stack. projectCount previews 1–3.

### transitions

SPEC — Page transitions (build in code; can't be previewed on this canvas).
• Post → article: when a reader clicks a post title (Home 'Recent writing', Writing index, 404 suggestions, prev/next links), that title glides and scales into the article's H1, landing in place.
• Everything else: old page fades out (~200ms); new page fades in while rising ~10px (~380ms, starting ~80ms in). Title morph ~520ms, easing cubic-bezier(.3,.9,.25,1).
• Back to the list: the article H1 glides back into its row in the list.
• All other navigation (nav links, About, Projects): only the soft fade/rise, no morph.
• Implementation: the browser View Transitions API (TanStack Router's viewTransition option, or document.startViewTransition). Give the clicked title and the article H1 the same view-transition-name (e.g. post-title) only for that navigation, so there is never more than one element with the name.
• Fallbacks: browsers without support just navigate normally; prefers-reduced-motion turns it off entirely. Never block navigation waiting for it.

### notfound

404: the lights are off and only the lamp cord glows. Pull it and the page lights up with a warm flash, then shows three recent posts and a way home.

### servererror

500: a handwritten 'Back in 5 min' card hangs from a nail; the 5 is scribbled out and '10' written above it — that correction is the only joke. One line below: 'Something broke on my end. I'm on it.' No buttons. The header's lamp cord has snapped: its frayed end sways and sparks now and then; click it and it jolts with a small fizz ('still broken'). The card swings once on load and again on hover (off with reduced motion). Tweaks › theme previews Light/Dark. In code this must be plain static HTML so it works when the server doesn't.

### cvCopy

CV blurb — current: “Same person, more bullet points.”
Alternates to try in code:
• “One page. Tested on printers, recruiters, and one fridge.”
• “One page, so it fits on the fridge next to your kid’s drawings.”

### cvViewer

SPEC — CV viewer: the white sheets ARE the uploaded PDF's pages (the grey bars are stand-ins). No embedded browser PDF viewer, no frame or toolbar inside the paper. Render each page with PDF.js onto a canvas sized to the sheet (crisp on retina via devicePixelRatio), stacked vertically with a small '1 / 2' caption between; the dark overlay scrolls, not the sheet. Add PDF.js's text layer so text stays selectable and readable by screen readers. Download / Open in new tab / × stay above the first page. Fallback if rendering fails: show the Download link.

### privacy

Privacy: linked from the footer only ('Privacy', after CV). The one gag: an empty cookie jar beside the intro. Click lifts the lid; the two slips inside (theme + 'character seen') rise and a note says 'Zero cookies. Just two notes your browser keeps for itself.' Click again closes it. The theme slip shows the real current theme. Hand-written margin notes under each section heading. Email uses the same press-and-hold reveal as About (address never in HTML source). Reduced motion: lid and slips switch without animation.

### privacyCheck

SPEC / verify before launch:
• Check the three privacy-policy URLs (Cloudflare, Umami, Remarkbox) still resolve.
• Confirm the transfer wording with each provider's DPA (SCCs; Cloudflare also uses the EU-US Data Privacy Framework).
• Use the real localStorage/sessionStorage key names in the table if you want to show them.
• 'Last updated' comes from one constant in site.ts so the top and bottom dates match.
• Remarkbox: confirm the login cookie's name and lifetime.
