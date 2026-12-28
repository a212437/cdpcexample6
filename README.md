# CDPC Puchong website

This is the website for **City Discipleship Presbyterian Church (CDPC) Puchong**, a Presbyterian church gathering at IOI Boulevard, Bandar Puchong Jaya, Selangor, Malaysia.

It is a static website built with [Astro](https://astro.build). That means every page is turned into plain HTML, CSS and JavaScript files ahead of time, so it loads quickly, works on any web host, and needs no database or server.

The published address is **https://a212437.github.io/cdpcexample6/**.

---

## Changing the words and dates

Almost everything a visitor reads comes from the files in `src/content/`. Each item is a small JSON file that can be edited in any text editor.

| What you want to change | Where to edit |
| --- | --- |
| A sermon (title, date, preacher, Bible passage, series, audio link) | `src/content/sermons/` — one file per sermon |
| A pastor, elder or deacon (name, role, biography) | `src/content/people/` — one file per person |
| Weekly gatherings and church-wide events | `src/content/events/` |
| News items | `src/content/news/` |
| Page text: Who we are, What we believe, Worship, Contact, Where we gather, Children's library | `src/content/pages/` |
| Service time, address, WhatsApp number, map links, calendar link | `src/content/pages/site.json` |

A few things to keep in mind:

- **Doctrinal text is copied word for word.** The story of the Bible, the DNA statement and the Westminster Standards summary on *What we believe* come from the church's own material. Please do not reword them without the church's agreement.
- **Only publish facts the church has given us.** If a detail is missing, it belongs in `CONTENT-QUESTIONS.md` rather than being guessed.
- **Photos:** read `PHOTO-PERMISSIONS.md` first. The site uses the church's own logo, fish mark and one photograph of a Sunday gathering. Do not add stock photos of people or any photo of a child.
- **Times** are written as `9:00 AM`, and copy uses British spelling.
- **Still to confirm with the church:** `CONTENT-QUESTIONS.md` lists every question that came up while building the site.
- **Where things came from:** `CREDITS.md` lists the logo, photo, fonts and licences.
- **Design rules:** `DESIGN.md` explains the colours, typefaces and layout ideas ("The D is a door") so future changes stay consistent.

---

## Publishing and running the site on your own computer

You need [Node.js](https://nodejs.org) version 20 or newer and npm (it comes with Node.js). Then, in this folder:

```bash
npm install        # download the tools the site needs
npm run dev        # work on the site with a live preview
npm run build      # build the finished site and its search index into dist/
npm run preview    # look at the finished site before publishing
```

- `npm run dev` shows a live preview at **http://localhost:4321/cdpcexample6/**.
- `npm run preview` serves the finished `dist/` folder at the same address. Run `npm run build` first.
- `npm run build` also runs **Pagefind**, which creates the search index in `dist/pagefind/`. Search is done entirely in the visitor's browser.

### Publishing with GitHub Pages

1. Push your changes to the `main` branch.
2. The workflow in `.github/workflows/deploy.yml` installs the tools, runs `npm run build` and uploads `dist/` to GitHub Pages. You can also start it by hand from the repository's **Actions** tab (**Deploy to GitHub Pages → Run workflow**).
3. **One-time setup:** in the repository on GitHub, open **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.

The site address and folder are set in two places. Change both together if the site ever moves to a different address:

- `astro.config.mjs` — `site` and `base`
- `src/lib/site.ts` — `SITE` and `BASE`

---

## How the folder is organised

```text
src/
  pages/        one file per web page (plus sitemap.xml and robots.txt)
  layouts/      the shared page wrapper (header, main, footer, metadata)
  components/   header, footer, search, shared sections and cards
  content/      all editable content (JSON files)
  lib/          small shared helpers (site address, sermon formatting)
  styles/       global.css — colours, type, spacing and shared classes
  assets/       self-hosted fonts and the home page photograph
public/
  brand/        logo, fish mark and favicon
scripts/        content harvest helpers and quality checks (not sent to visitors)
```

The search index (`dist/pagefind/`) and the optimised images in `dist/_astro/` are created at build time.

---

## Useful checks before publishing

The scripts below are local helpers; they are not part of the live website. Start `npm run build` and `npm run preview` first, then run:

| Command | What it checks |
| --- | --- |
| `node scripts/check-site.mjs` | Every internal link, image, stylesheet, script, font, the sitemap, page titles/descriptions/canonical links, and that none of the banned phrases appear |
| `node scripts/qa-interact.mjs` | Site search, sermon filters, click-to-load map and calendar, mobile menu, current-page markers and the 404 page |
| `node scripts/qa-axe.mjs` | Accessibility scan with axe-core at phone and desktop sizes |
| `node scripts/qa-measure.mjs` | Horizontal overflow, tap-target sizes and browser errors on every template at 375, 768, 1280 and 1920 pixels |
| `node scripts/qa-lighthouse.mjs` | Lighthouse scores (performance, accessibility, best practices, SEO) on the main pages |

On Windows, stop `npm run preview` (Ctrl+C) before running `npm run build` again, then start it again; otherwise the preview can hold files open and the build cannot replace them.

`npm run content` rebuilds the JSON files from the saved harvest in `scripts/`; `npm run harvest` also re-crawls `puchong.cdpc.my` first. You only need these if you want to pull fresh content from the church's old website.

---

## Privacy and third parties

- No cookies, no analytics, no tracking pixels and no contact forms. Messages go through WhatsApp, and the site simply links there.
- No third-party scripts or font services. Fonts are served from this site.
- Search runs inside the visitor's browser using a local index.
- The Google Map and the Google Calendar do not load until the visitor clicks **Load**. Before that, no request is sent to Google.
- Outbound links go to WhatsApp, Facebook, Spotify, Google Drive, Waze and the children's library website. Each opens in a new tab and says so.
- The full privacy note is at `/cdpcexample6/privacy/`.

## Known limits

- **Sermon audio** links to wherever the recording lives (Spotify, Google Drive or Anchor), as listed on the church's source site. Five older sermons have no recording listed there. Audio is linked, never embedded.
- **News** links to the church's Facebook page, because Facebook posts cannot be read automatically.
- **Logo:** the brief supplied a PNG of the logo. If the church has an official SVG version, drop it in `public/brand/` and update the paths in `src/components/Footer.astro` and `src/components/Head.astro`.

## Licence and credits

The text, logo, fish mark and congregation photograph belong to City Discipleship Presbyterian Church, Puchong. Fonts are self-hosted under the SIL Open Font Licence. See `CREDITS.md` for the full list.
