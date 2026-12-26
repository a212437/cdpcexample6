// Local visual QA helper (not shipped). Captures each direct section of <main>
// plus header and footer at a given viewport width.
//   node scripts/shoot-sections.mjs <url> <name> <width> [height]
import puppeteer from 'puppeteer-core';
import fs from 'node:fs/promises';

const [url, name, widthArg = '1280', heightArg = '900'] = process.argv.slice(2);
const width = Number(widthArg);
const height = Number(heightArg);
await fs.mkdir('.screenshots', { recursive: true });

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox', '--hide-scrollbars', '--force-device-scale-factor=1'],
});
const page = await browser.newPage();
await page.setViewport({ width, height, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });
await new Promise((r) => setTimeout(r, 1300));

// Top viewport (with sticky header).
await page.screenshot({ path: `.screenshots/${name}-${width}-top.png` });

const sections = await page.$$('main > *');
let i = 0;
for (const el of sections) {
  i += 1;
  const box = await el.boundingBox();
  if (!box) continue;
  const cls = await el.evaluate((n) => (n.className || n.tagName).toString().split(' ')[0]);
  const file = `.screenshots/${name}-${width}-${String(i).padStart(2, '0')}-${cls}.png`;
  await el.screenshot({ path: file });
  console.log(file, Math.round(box.height));
}
const footer = await page.$('footer');
if (footer) {
  await footer.screenshot({ path: `.screenshots/${name}-${width}-footer.png` });
  console.log('footer captured');
}
await browser.close();
