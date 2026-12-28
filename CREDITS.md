# Credits and licences

## Brand and church material

- **CDPC Puchong logo** (`public/brand/cdpc-logo.png`): supplied with the brief (attached image). All rights remain with City Discipleship Presbyterian Church. `public/brand/cdpc-logo-432.png` is a resized copy of the same logo used in the footer so phones and laptops do not download the full-size file.
- **Fish mark** (`public/brand/fish-mark.svg`): the church's own logo asset from `https://puchong.cdpc.my/themes/cdpcpuchong/logo.svg`. All rights remain with the church.
- **Congregation photograph** (`src/assets/photos/worship-congregation.jpg`): the church's own photograph from `https://puchong.cdpc.my/themes/cdpcpuchong/img/hero/cong3.jpg`, used for the home page hero. Permission status is tracked in `PHOTO-PERMISSIONS.md`.
- **Text, sermons, leader biographies and page content**: © City Discipleship Presbyterian Church, Puchong, harvested from `https://puchong.cdpc.my` and combined with the church member's notes supplied with the brief.

## Typefaces (self-hosted)

All three families are licensed under the SIL Open Font Licence 1.1. Fonts and licence texts live in `src/assets/fonts/` and are bundled into the static build (no font CDN).

| Face | Role | Source | Licence |
| --- | --- | --- | --- |
| **Unbounded** (variable) | Display | `@fontsource-variable/unbounded`, The Unbounded Project Authors | SIL OFL 1.1 |
| **Instrument Sans** (variable) | Body and interface | `@fontsource-variable/instrument-sans`, The Instrument Sans Project Authors | SIL OFL 1.1 |
| **Newsreader** (variable, italic/normal) | Scripture and pull quotes only | `@fontsource-variable/newsreader`, The Newsreader Project Authors | SIL OFL 1.1 |

## Original artwork

Unless credited above, every visual device on this site (the square "D" frames, threshold plates, typographic sermon covers, leader monograms, arcs and layout compositions) is original CSS, SVG or typographic work created for CDPC Puchong during this build. No stock images, icon libraries, third-party illustration sets or AI-generated images are used.

## Open-source tooling

- **Astro** (MIT) — static site framework.
- **Pagefind** (MIT) — static full-text search, bundled locally after build.
- **Sharp** (Apache 2.0) — image processing at build time.
- **Cheerio** (MIT) and **node-ical** (ISC) — used only in local harvest scripts, never shipped to visitors.
- **Fontsource** packages — self-hosted font files.
- **Lighthouse** (Apache 2.0), **axe-core** (MPL 2.0) and **Puppeteer** (Apache 2.0) — local quality checks only (dev dependencies, never shipped to visitors).

## Source archive

- Sermons, leaders, calendar, and page text: `https://puchong.cdpc.my` (Drupal site).
- Public Google Calendar feed for CDPC Puchong, referenced by `https://puchong.cdpc.my/when/calendar`: calendar ID `27q4ebbj1l9tejf04k199be12o@group.calendar.google.com`.
