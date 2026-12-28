# NOTES

## Done
- P1 Harvest: 25 pages, 13 leaders, 465 sermons, 4 events, 2 news; gaps in `CONTENT-QUESTIONS.md`.
- P2/P3 Art direction + build: Hallmark "The D is a door" (`DESIGN.md`); Astro 5, self-hosted fonts, Nav + Pagefind, home.
- P4 Pages: 10 top-level pages, 13 leader pages, 465 sermon pages, 404, sitemap, robots; sloplint 0 FAIL.
- P5 QA + polish: README, Pages workflow, axe/measure/Lighthouse scripts; critique 35/40; F1–F7 fixed; sloplint 0 FAIL (15 templates + 6 colourways); axe 0; LH mobile perf 99–100, a11y/BP 100, SEO 100 (404 66 by design), CLS 0.

## Decided
- `npm run build` = `astro build && pagefind --site dist`; run QA against `astro preview --port 4321`; stop preview before rebuilding on Windows.
- Intentional detector findings: cream paper palette, Instrument Sans, 12px plate shadows, Newsreader italic for scripture only.
- No push until Phase 6.

## Next — Phase 6
- Final `git add -A` + commit + `git branch -M main` + `git push -u origin main`; enable Pages (GitHub Actions); final report.
