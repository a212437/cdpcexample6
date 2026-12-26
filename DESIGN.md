# DESIGN.md — CDPC Puchong

**Hallmark · v2.0.0 · custom direction**

- **Idea** · The boxed D at the centre of the church's logo is a door: a square threshold from the city into a settled, light-filled room. The two fish arcs are the road that crosses it.
- **Look** · Sampled logo green `#47704C`, deep forest ink `#0A241C`, warm limestone paper `#F7EFE1`, logo teal `#18A898` / `#27C2AE`, and sanctuary amber `#F3B74A`. Display: **Unbounded** (geometric, boxy, circular, clear of every catalog theme). Body/interface: **Instrument Sans**. Outlier: **Newsreader italic**, used only for scripture and creed lines.
- **Signature** · The "Threshold": a square, paper-framed photograph of the congregation at worship in the hero, cut like the D-box and overlapped by a paper plate carrying Sunday's time. The same square, arcs and colour-block typography recur as the site's structural grammar.
- **Chrome** · Nav: a forest wayfinding bar with grouped "Explore" and "Gather" disclosure panels, direct Sermons link, Search and Say hello. Footer: a tall address plate with oversized wordmark, contact routes and grouped links.
- **Sections** · Hero Threshold · Our DNA three-row ledger · The story we live in five colour columns · Latest sermon sleeve + recent list · Gather time plates · Leadership monogram register · News & hello band · Footer.
- **Material** · Real: 465 sermons, 13 bios, one church photograph (adults only), logo, fish mark, address, calendar. Original: all frames, plates, covers, monograms and arcs. Absent: stock photos, portraits, metrics, testimonials.
- **Sweep** · See `NOTES.md` for sloplint, axe and Lighthouse outcomes.

## The concept

The logo is not a decorative badge; it is the plan. Its bold geometric C, P and C wrap around a boxed D, while two fish arcs cross the wordmark from top-left to bottom-right. We read the D-box as a doorway and the arcs as the road: grace that reaches into Puchong and gathers a diverse family into Christ. Every page is built on that one thought.

The "D frame" becomes a square container for the things that matter most: the congregation photograph, the service time plate, sermon covers, leader monograms, the five acts of the story. Fish arcs appear as the teal road (the source fish mark plus original CSS curve rules) and never as decorative clip-art. No page is a white document with a header: each opens on a forest masthead or a colour field, then moves through paper and saturated panels with editorial rhythm. The goal is warm, confident, reverent and unmistakably CDPC Puchong.

## Palette

| Token | Hex | Source and job |
| --- | --- | --- |
| `--color-forest-950` | `#0A241C` | Deepest ground; nav, footer, dark sections |
| `--color-forest-900` | `#10362B` | Hero and page mastheads |
| `--color-logo` | `#47704C` | Exact dominant field sampled from the supplied logo PNG (71.9% of pixels); logo plates |
| `--color-teal` | `#18A898` | Sampled logo arc colour (source SVG simplifies it to `#1ABC9C`); fills and graphics |
| `--color-teal-bright` | `#27C2AE` | Luminous arc accent on forest; decorative and small areas |
| `--color-teal-deep` | `#0A6E63` | Accessible teal text/links on paper |
| `--color-sun` | `#F3B74A` | Sanctuary amber, the warm light inside the door; primary actions and highlight panels |
| `--color-paper` | `#F7EFE1` | Warm limestone paper; light sections and text on forest |
| `--color-paper-deep` | `#ECE0CC` | Second paper rung for schedule / alternate bands |
| `--color-ink` | `#11211B` | Tinted green-black text and outlines (never pure black) |

Teal and amber are used in large, deliberate fields rather than as timid accents. Colour roles are declared per surface; accent footprint in any one viewport stays under the Hallmark ceiling.

## Typography

- **Display: Unbounded 700.** Wide geometric capitals and rounded bowls echo the logo's boxed D and circular C. Sentence case, tight tracking (`-0.03em`), line-height 1.02–1.08. Hero: `clamp(2.5rem, 5.2vw, 5.25rem)`; section heads: `clamp(2rem, 3.7vw, 3.75rem)`.
- **Body/interface: Instrument Sans 400/600.** Humanist, open, slightly quirky; labels are sentence case at 13–14px with no tracking. Body copy 17–18px, line-height 1.6, measure ≤ 65ch.
- **Outlier: Newsreader italic 400.** Only for scripture, creed and pull quotes. It gives reverence and warmth without turning the whole site into a serif editorial cliché.
- No small tracked capitals, no eyebrow labels, no accent word inside a heading, no gradients on text.

## Shape language

- **The square (D-box):** sharp or 2px-radius frames, 2px rules, paper plates and colour blocks. Used for photo, time plates, sermon covers, leader monograms and the story panels.
- **The arc (fish road):** the supplied fish mark, plus one or two oversized circular-arc strokes per page at low density. Never more than one arc motif per screen.
- **Controls:** chunky rectangular buttons, 2px border, 4px radius, minimum 48px height; amber fill + ink text for the single primary action style. Focus is a 3px instant outline, teal-deep on light surfaces and amber on dark.
- **Radius scale:** 0 on image plates and structural blocks, 4px on controls, 8px on small inline tags. No soft cards floating in cards.

## Imagery

There is one real photograph on the site: the church's own `cong3.jpg`, showing a speaker and the congregation (adults) at worship, cropped square and graded warm. It sits inside the hero D-frame. No stock photos, no AI images, no photos of children. Everything else is type, colour, the logo, the fish mark and original CSS geometry. Sermon pages use typographic "sleeves" keyed to series colours; leaders use monogram tiles instead of empty portrait slots.

## Motion

One orchestrated page-load moment: the hero photograph settles into its frame while the amber time plate slides up 12px and the arcs draw across. Dropdown panels and the mobile menu open with transform/opacity; controls shift by 2px on hover and focus. Nothing auto-rotates. Every animation collapses under `prefers-reduced-motion: reduce`; content is visible with scripting off. No layout properties are animated.

## Layout principles

- 12-column grid, capped at 1320px, page gutter `clamp(20px, 4.5vw, 64px)`; at 1920 the gutters grow and the content holds.
- Alternate rungs of the surface ladder: forest → paper → paper-deep → forest/teal → paper → amber/forest → forest. Avoid identical seams.
- Asymmetric weight: 7/5 hero split; typographic ledger rows; five unequal colour columns; 5/7 schedule poster; single strong headline per screen with roughly 80 words or fewer.
- Mobile-first: single column at 375, two-column grids from 768, editorial split from 1280. No horizontal scroll at any width.
- Headlines are set as phrases with `text-wrap: balance` avoided on display heads; body uses `text-wrap: pretty`.

## Why this answers "a little bit white overall, aesthetically quite bland"

White is no longer the default surface. The site lives in forest green, warm paper and saturated teal/amber fields, with a monumental geometric type voice taken directly from the logo and a real congregation photograph framed as the doorway. The palette, shapes and recurring square-and-arc grammar could only belong to CDPC Puchong; remove the name and the boxed D, fish road and forest/teal/amber world still identify it.
