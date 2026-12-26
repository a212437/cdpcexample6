# NOTES

## Phase 1 — Content harvest (done)
- Polite crawl (48 requests, 1/sec) of puchong.cdpc.my: 25 pages incl. /links-we, 13 leaders, 465 sermons (24 listing pages, 2017-11-26 to 2026-12-20).
- Generated `src/content/`: 465 sermon JSON files, 13 people, 4 events, 2 news/channel items, page data. Generator: `scripts/build-content.mjs`.
- Calendar: Google Calendar public feed harvested; latest one-off events are 2019 and only Prayer (1st Sunday 8:30 AM) + Holy Communion (1st Sunday) recur indefinitely. News page has no posts from Facebook.
- Audio: 194 Spotify-domain, 158 Google Drive, 108 anchor.fm, 5 missing. Displayed honestly, logged in `CONTENT-QUESTIONS.md`.
- Assets: logo PNG + fish mark SVG, one source photo (cong3, adults) chosen; child photos excluded. Fonts self-hosted (Unbounded, Instrument Sans, Newsreader, OFL).
- Logged all conflicts in `CONTENT-QUESTIONS.md`, photo consent in `PHOTO-PERMISSIONS.md`, licences in `CREDITS.md`.
- Decided: sermon series from shared prefixes (25 series), 35 preachers after documented alias merges; scripture book extraction for filters.

## Next — Phase 2
- Sample logo colours, write `DESIGN.md` custom direction ("The D is a door"), then build home page.
