# CDPC Puchong website — agent guide

Read `NOTES.md` first, then `git log --oneline -10`; continue at the first unfinished phase. After every phase: commit and update `NOTES.md` (15 lines max: done, decided, next). Commit after each phase; push only in Phase 6. Never force-push or commit secrets.

## Content rules
- Facts come only from the member's notes (which win) and `puchong.cdpc.my`. Copy doctrinal text word for word.
- Never invent times, people, parking, doctrine, programmes or FAQs. Missing facts go to `CONTENT-QUESTIONS.md`.
- British spelling; times as `9:00 AM`. Show the pastor as "Josh Ng" (notes say "Pastor Joshua Ng").
- Forbidden: any "Plan your visit" page/button/link or the phrases "Your first Sunday, made simple", "The shape of a Sunday", "Everything else you might wonder", "Ordinary people, following Jesus.", "Finding the room", "Before you come", "You are welcome, really", "The best introductions happen in person."
- No stock photos of people as the congregation, no photos of children. Church photos/logo only; other imagery original or licensed in `CREDITS.md`. Identifiable people in photos go in `PHOTO-PERMISSIONS.md`.

## Engineering
- Astro static site at `/cdpcexample6/`; data in `src/content`, components in `src/components`, pages in `src/pages`.
- Self-host fonts; no third-party runtime scripts/cookies; width/height on images; `lang="en-MY"`; WCAG 2.2 AA; Lighthouse mobile 95+.

## Design
- Direction is locked in `DESIGN.md` during Phase 2; read it before building or changing UI. The logo (raster in `public/brand/`) is the source of palette and shape.
