# NOTES

## Done
- P1 Content harvest: 25 pages, 13 leaders, 465 sermons (2017-11-26 to 2026-12-20), 4 events, 2 news links; data in `src/content/` via `scripts/build-content.mjs`. Gaps logged in `CONTENT-QUESTIONS.md`.
- P2 Art direction: Hallmark custom "The D is a door" locked in `DESIGN.md`; forest/paper/teal/amber, Unbounded + Instrument Sans + Newsreader italic, square D-frames + fish arcs.
- P3 Build: Astro 5 static scaffold at `/cdpcexample6/`, self-hosted fonts, tokens, Head/Footer/Nav (explore/gather panels + Pagefind search dialog), `Base.astro`, full home page. sloplint --render: 0 FAIL, 2 REFLEX (long sermon title wraps), 1 WARN (93 words).

## Decided
- Home: hero threshold photo D-frame + amber 9:00 AM plate; DNA ledger; five-panel story chord; latest sermon sleeve; gather time plates; 13 monogram leader tiles; say-hello band.
- Every page reuses `.wrap`, `.page-head`, square D-frames, plates and arcs. `npm run build` = `astro build && pagefind --site dist`.
- No push until Phase 6.

## Next — Phase 4
- Build remaining pages: who-we-are, what-we-believe, leadership + [slug], sermons + [slug], news, contact, worship, events, where-we-gather, childrens-library, privacy, 404, sitemap, robots.
