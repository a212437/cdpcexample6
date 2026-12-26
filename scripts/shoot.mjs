// Local visual QA helper (not shipped). Usage:
//   node scripts/shoot.mjs <url> <name> [widths=375,768,1280,1920] [full=1] [height]
import puppeteer from 'puppeteer-core';
import fs from 'node:fs/promises';

const [url, name, widthsArg = '375,768,1280,1920', fullArg = '1', heightArg = '900'] = process.argv.slice(2);
const widths = widthsArg.split(',').map(Number);
const height = Number(heightArg);
await fs.mkdir('.screenshots', { recursive: true });

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox', '--hide-scrollbars', '--force-device-scale-factor=1'],
});

for (const width of widths) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 1400));
  const info = await page.evaluate(() => {
    const r = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const b = el.getBoundingClientRect();
      return { top: Math.round(b.top + scrollY), bottom: Math.round(b.bottom + scrollY), left: Math.round(b.left), right: Math.round(b.right), w: Math.round(b.width), h: Math.round(b.height) };
    };
    return {
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      height: document.documentElement.scrollHeight,
      h1: r('h1'),
      lede: r('.hero__lede, .page-head__lede'),
      hero: r('.hero'),
      heroArc: r('.hero__plate'),
      firstImg: r('main img'),
      firstSectionAfterHero: r('main > section:nth-of-type(2)'),
    };
  });
  const out = `.screenshots/${name}-${width}.png`;
  await page.screenshot({ path: out, fullPage: fullArg === '1' });
  console.log(width, JSON.stringify(info), errors.length ? `ERRORS: ${errors.join(' | ')}` : '');
  await page.close();
}
await browser.close();
