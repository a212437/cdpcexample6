# NOTES

## Phase 1 — Content harvest (done)
- Polite crawl (48 requests, 1/sec) of puchong.cdpc.my: 25 pages incl. /links-we, 13 leaders, 465 sermons (24 listing pages, 2017-11-26 to 2026-12-20).
- Generated `src/content/`: 465 sermon JSON, 13 people, 4 events, 2 news/channel items, page data. Generator: `scripts/build-content.mjs`.
- Calendar feed harvested; only Prayer (1st Sunday 8:30 AM) + Holy Communion (1st Sunday) recur. News page has no posts.
- Audio: 194 Spotify-domain, 158 Drive, 108 anchor.fm, 5 missing; labelled honestly. Conflicts and gaps logged in `CONTENT-QUESTIONS.md`, `PHOTO-PERMISSIONS.md`, `CREDITS.md`.
- Assets: logo PNG + fish mark SVG, one adult-only source photo (cong3). Fonts self-hosted (Unbounded, Instrument Sans, Newsreader, OFL).

## Phase 2 — Art direction (done)
- Hallmark custom run; sampled logo colours; `DESIGN.md` locks "The D is a door": forest/paper/teal/amber, Unbounded + Instrument Sans + Newsreader italic (scripture only), square D-frames + fish-arc road.
- Decided: dark forest mastheads and saturated colour fields replace white-document pages; one hero photo with CSS treatment; no stock, no portraits.

## Next — Phase 3
- Astro scaffold + tokens, layout/nav/footer, home page hero to flagship bar; sloplint --render.
