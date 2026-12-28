// Local QA: measures every main template at 375, 768, 1280 and 1920 px and saves full-page screenshots.
//   node scripts/qa-measure.mjs [base=http://localhost:4321/cdpcexample6]
import puppeteer from 'puppeteer-core';
import fs from 'node:fs/promises';

const BASE = process.argv[2] ?? 'http://localhost:4321/cdpcexample6';
const widths = [375, 768, 1280, 1920];

const pages = [
  ['/', 'home'],
  ['/who-we-are/', 'who-we-are'],
  ['/what-we-believe/', 'what-we-believe'],
  ['/leadership/', 'leadership'],
  ['/leadership/pastor-josh-ng/', 'person'],
  ['/sermons/', 'sermons'],
  ['/sermons/2026-12-20-521-the-gospel-according-to-zephaniah/', 'sermon'],
  ['/news/', 'news'],
  ['/contact/', 'contact'],
  ['/worship/', 'worship'],
  ['/events/', 'events'],
  ['/where-we-gather/', 'where-we-gather'],
  ['/childrens-library/', 'childrens-library'],
  ['/privacy/', 'privacy'],
  ['/404.html', '404'],
];

await fs.mkdir('.screenshots', { recursive: true });
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox', '--hide-scrollbars', '--force-device-scale-factor=1'],
});

const problems = [];
for (const width of widths) {
  const height = width === 375 ? 812 : width === 768 ? 1024 : width === 1280 ? 800 : 1080;
  console.log(`\n== ${width}px ==`);
  for (const [urlPath, name] of pages) {
    const page = await browser.newPage();
    await page.setViewport({ width, height, deviceScaleFactor: 1 });
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => {
      if (m.type() === 'error' && !/net::ERR|Failed to load resource/.test(m.text())) errors.push(m.text());
    });
    await page.goto(BASE + urlPath, { waitUntil: 'networkidle0', timeout: 60000 });
    await new Promise((r) => setTimeout(r, 300));
    const m = await page.evaluate((w) => {
      const doc = document.documentElement;
      const h1 = document.querySelector('h1');
      const r = h1?.getBoundingClientRect();
      // Any element sticking out past the right edge of the viewport (excluding decorative elements clipped by a parent).
      const offenders = [];
      for (const el of document.querySelectorAll('body *')) {
        const cs = getComputedStyle(el);
        if (cs.position === 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') continue;
        const b = el.getBoundingClientRect();
        if (b.width === 0 || b.height === 0) continue;
        if (b.right > w + 1 || b.left < -1) {
          // Ignore elements inside an ancestor that clips overflow.
          let clipped = false;
          for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
            const pcs = getComputedStyle(p);
            if (/(hidden|clip)/.test(pcs.overflowX + pcs.overflow)) {
              clipped = true;
              break;
            }
          }
          if (!clipped) offenders.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]}(${Math.round(b.left)}..${Math.round(b.right)})`);
          if (offenders.length > 3) break;
        }
      }
      // Smallest standalone interactive targets.
      let minTarget = 999;
      for (const el of document.querySelectorAll('a.btn, button, summary, select, input:not([type=hidden]), .nav-search')) {
        const b = el.getBoundingClientRect();
        if (b.width === 0 || b.height === 0) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || cs.display === 'none') continue;
        minTarget = Math.min(minTarget, Math.round(Math.min(b.width, b.height)));
      }
      return {
        sw: doc.scrollWidth,
        cw: doc.clientWidth,
        height: Math.round(doc.scrollHeight),
        h1: r ? `${Math.round(r.width)}x${Math.round(r.height)} @${Math.round(r.left)},${Math.round(r.top)}` : 'none',
        offenders,
        minTarget: minTarget === 999 ? 0 : minTarget,
      };
    }, width);
    const overflow = m.sw - m.cw;
    if (overflow > 0) problems.push(`${name} @${width}: horizontal overflow ${overflow}px (${m.offenders.join(', ')})`);
    if (m.offenders.length) problems.push(`${name} @${width}: elements past viewport (${m.offenders.join(', ')})`);
    if (errors.length) problems.push(`${name} @${width}: JS errors ${errors.join(' | ')}`);
    console.log(
      `${name.padEnd(18)} ${String(m.sw).padStart(4)}/${String(m.cw).padEnd(4)} overflow ${String(overflow).padStart(3)}  page ${String(m.height).padStart(5)}px  h1 ${m.h1.padEnd(22)} min control ${m.minTarget}px` +
        (m.offenders.length ? `  OFFENDERS ${m.offenders.join(', ')}` : ''),
    );
    if (width === 375 || width === 768 || width === 1280 || width === 1920) {
      await page.screenshot({ path: `.screenshots/measure-${name}-${width}.png`, fullPage: true });
    }
    await page.close();
  }
}

await browser.close();
console.log('\n' + (problems.length ? `${problems.length} layout problem(s):\n  ` + problems.join('\n  ') : 'qa-measure: no overflow, no offenders, no JS errors'));
process.exit(problems.length ? 1 : 0);
