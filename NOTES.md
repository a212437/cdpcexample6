# NOTES

## Done
- P1 Harvest: 25 pages, 13 leaders, 465 sermons, 4 events, 2 news; `scripts/build-content.mjs` -> `src/content/`. Gaps in `CONTENT-QUESTIONS.md`.
- P2 Art direction: Hallmark custom "The D is a door" (`DESIGN.md`); forest/paper/teal/amber, Unbounded/Instrument Sans/Newsreader italic, square D-frames + fish arcs.
- P3 Build: Astro 5 scaffold, self-hosted fonts, Nav (Explore/Gather + Pagefind search) + home; sloplint 0 FAIL.
- P4 Pages: 10 top-level pages, 13 leader pages, 465 sermon pages, 404, sitemap, robots. QA: `check-site` (20,874 internal links, sitemap 490) and `qa-interact` (search, filters, embeds, mobile menu, 404) clear; sloplint --render 0 FAIL on 15 templates + 8 sermon colourways.

## Decided
- People detail route uses `pathSlug` (`leadership/pastor-josh-ng/`); sermons detail `sermons/<slug>/`; links via `href()`/`canonical()`; `_blank` links carry `noopener noreferrer` + visually-hidden "(opens in a new tab)".
- Copy stays verbatim: screen-budget notes (58) are NOTE under `copy: verbatim`; tall panels/plates carry the text instead of cutting it.
- Click-to-load `FrameEmbed` for map/calendar (nothing third-party loads before click). No push until Phase 6.

## Next — Phase 5
- Lighthouse mobile 95+, axe, `/impeccable critique` + polish, measure 375/768/1280/1920, README + `.github/workflows/deploy.yml`.
