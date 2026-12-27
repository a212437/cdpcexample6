// Local QA: drives the built preview site through its interactive pieces.
//   node scripts/qa-interact.mjs [base=http://localhost:4321/cdpcexample6]
import puppeteer from 'puppeteer-core';

const BASE = process.argv[2] ?? 'http://localhost:4321/cdpcexample6';
const failures = [];
const log = [];
const ok = (label, cond, detail = '') => {
  if (cond) log.push(`  ok   ${label}${detail ? ' — ' + detail : ''}`);
  else failures.push(`${label}${detail ? ' — ' + detail : ''}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox'],
});

async function visit(path, viewport = { width: 1440, height: 900 }) {
  const page = await browser.newPage();
  await page.setViewport({ ...viewport, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errors.push(m.text());
  });
  await page.goto(BASE + path, { waitUntil: 'networkidle0', timeout: 60000 });
  return { page, errors };
}

// 1. Home: leader tiles point at real person pages; say-hello and CTAs resolve.
{
  const { page, errors } = await visit('/');
  const tiles = await page.$$eval('.leader-tile', (as) =>
    as.map((a) => ({ href: a.getAttribute('href'), text: a.textContent.trim().replace(/\s+/g, ' ') })),
  );
  ok('home: leadership tiles link to detail routes', tiles.length >= 1 && tiles.every((t) => /\/leadership\/(pastor|elder|deacon)-[a-z-]+\/$/.test(t.href)), `${tiles.length} tiles, e.g. ${tiles[0]?.href}`);
  for (const t of tiles) {
    const res = await page.evaluate(async (u) => (await fetch(u)).status, t.href);
    ok(`home: tile resolves ${t.href.replace('/cdpcexample6', '')}`, res === 200, `HTTP ${res}`);
  }
  ok('home: no console errors', errors.length === 0, errors.join(' | '));
  await page.close();
}

// 2. Nav current-page marker on every top-level page and a detail page.
const navCases = [
  ['/who-we-are/', '/who-we-are/'],
  ['/what-we-believe/', '/what-we-believe/'],
  ['/leadership/', '/leadership/'],
  ['/leadership/pastor-josh-ng/', '/leadership/'],
  ['/sermons/', '/sermons/'],
  ['/sermons/2026-12-20-521-the-gospel-according-to-zephaniah/', '/sermons/'],
  ['/news/', '/news/'],
  ['/contact/', '/contact/'],
  ['/worship/', '/worship/'],
  ['/events/', '/events/'],
  ['/where-we-gather/', '/where-we-gather/'],
  ['/childrens-library/', '/childrens-library/'],
  ['/privacy/', null],
  ['/404.html', null],
];
for (const [path, expected] of navCases) {
  const { page, errors } = await visit(path);
  const res = await page.evaluate((exp) => {
    const marked = [...document.querySelectorAll('.site-header [aria-current]')].map((el) => ({
      tag: el.tagName,
      current: el.getAttribute('aria-current'),
      href: el.getAttribute('href'),
    }));
    return { marked, h1: document.querySelector('h1')?.textContent.trim() ?? '' };
  }, expected);
  if (expected) {
    const pageLink = res.marked.find((m) => m.current === 'page' && m.href === '/cdpcexample6' + expected);
    const section = res.marked.find((m) => m.current === 'true');
    ok(`nav marker ${path}`, Boolean(pageLink || (path.includes('/leadership/') || path.includes('/sermons/')) && section), JSON.stringify(res.marked));
  } else {
    ok(`no nav marker needed ${path}`, res.marked.length === 0, JSON.stringify(res.marked));
  }
  ok(`h1 present ${path}`, res.h1.length > 0, res.h1.slice(0, 60));
  ok(`no JS errors ${path}`, errors.length === 0, errors.join(' | '));
  await page.close();
}

// 3. Site search (Pagefind) opens, queries, and returns working links.
{
  const { page, errors } = await visit('/');
  await page.click('[data-search-open]');
  await sleep(200);
  const open = await page.$eval('dialog[data-search-dialog]', (d) => d.open);
  ok('search: dialog opens', open);
  await page.type('[data-search-input]', 'Zephaniah');
  await page.waitForFunction(
    () => document.querySelectorAll('[data-search-results] a').length > 0,
    { timeout: 15000 },
  ).catch(() => {});
  const results = await page.$$eval('[data-search-results] a', (as) =>
    as.slice(0, 5).map((a) => ({ href: a.getAttribute('href'), text: a.textContent.trim().replace(/\s+/g, ' ').slice(0, 80) })),
  );
  ok('search: returns results for "Zephaniah"', results.length > 0, `${results.length}+ results`);
  ok('search: result links carry the base path', results.every((r) => r.href?.startsWith('/cdpcexample6/')), results.map((r) => r.href).join(', '));
  const status = await page.$eval('[data-search-status]', (el) => el.textContent.trim());
  log.push(`       status: ${status}`);
  if (results[0]) {
    const res = await page.evaluate(async (u) => (await fetch(u)).status, results[0].href);
    ok('search: first result resolves', res === 200, results[0].href);
  }
  // Chrome clears a focused search input on the first Escape, so a second Escape closes the dialog.
  await page.keyboard.press('Escape');
  await sleep(300);
  if (await page.$eval('dialog[data-search-dialog]', (d) => d.open)) {
    await page.keyboard.press('Escape');
    await sleep(300);
  }
  const closed = await page.$eval('dialog[data-search-dialog]', (d) => d.open);
  ok('search: Escape closes dialog', closed === false);
  ok('search: no JS errors', errors.length === 0, errors.join(' | '));
  await page.close();
}

// 4. Sermon archive filters, URL sync, show more, clear.
{
  const { page, errors } = await visit('/sermons/');
  const initial = await page.evaluate(() => ({
    visible: [...document.querySelectorAll('li[data-sermon]')].filter((li) => !li.hidden).length,
    total: document.querySelectorAll('li[data-sermon]').length,
    moreHidden: document.querySelector('[data-filter-more]').hidden,
    formHidden: document.querySelector('form[data-filters]').hidden,
  }));
  ok('sermons: 465 rows, 30 shown first', initial.total === 465 && initial.visible === 30, JSON.stringify(initial));
  ok('sermons: filter form revealed by JS', initial.formHidden === false);
  ok('sermons: show more visible', initial.moreHidden === false);

  await page.click('[data-filter-more]');
  const afterMore = await page.evaluate(() => [...document.querySelectorAll('li[data-sermon]')].filter((li) => !li.hidden).length);
  ok('sermons: show more reveals 60', afterMore === 60, String(afterMore));

  await page.select('[data-filter-preacher]', 'Tony Thavasilan');
  await sleep(400);
  const byPreacher = await page.evaluate(() => ({
    visible: [...document.querySelectorAll('li[data-sermon]')].filter((li) => !li.hidden).length,
    allMatch: [...document.querySelectorAll('li[data-sermon]')].filter((li) => !li.hidden).every((li) => li.dataset.preacher === 'Tony Thavasilan'),
    status: document.querySelector('[data-filter-status]').textContent.trim(),
    url: location.search,
    clearDisabled: document.querySelector('[data-filter-clear]').disabled,
  }));
  ok('sermons: preacher filter works', byPreacher.visible > 0 && byPreacher.allMatch, `${byPreacher.visible} shown; "${byPreacher.status}"; url ${byPreacher.url}`);
  ok('sermons: clear enabled when filtered', byPreacher.clearDisabled === false);

  await page.type('[data-filter-q]', 'zephaniah');
  await sleep(400);
  const byQuery = await page.evaluate(() => ({
    visible: [...document.querySelectorAll('li[data-sermon]')].filter((li) => !li.hidden).map((li) => li.querySelector('a')?.getAttribute('href')),
    status: document.querySelector('[data-filter-status]').textContent.trim(),
    url: location.search,
  }));
  ok('sermons: query narrows to Zephaniah', byQuery.visible.length >= 1 && byQuery.visible.length < 20, `${byQuery.visible.length} shown; url ${byQuery.url}`);

  await page.click('[data-filter-clear]');
  await sleep(400);
  const cleared = await page.evaluate(() => ({
    visible: [...document.querySelectorAll('li[data-sermon]')].filter((li) => !li.hidden).length,
    q: document.querySelector('[data-filter-q]').value,
    preacher: document.querySelector('[data-filter-preacher]').value,
    url: location.search,
  }));
  ok('sermons: clear resets filters', cleared.visible === 30 && cleared.q === '' && cleared.preacher === '' && cleared.url === '', JSON.stringify(cleared));

  await page.select('[data-filter-book]', 'Zephaniah');
  await sleep(400);
  const byBook = await page.evaluate(() => ({
    visible: [...document.querySelectorAll('li[data-sermon]')].filter((li) => !li.hidden).length,
    allMatch: [...document.querySelectorAll('li[data-sermon]')].filter((li) => !li.hidden).every((li) => li.dataset.books.split('|').includes('Zephaniah')),
    url: location.search,
  }));
  ok('sermons: book filter works', byBook.visible > 0 && byBook.allMatch, `${byBook.visible} shown; url ${byBook.url}`);

  // Deep link via URL query.
  await page.goto(BASE + '/sermons/?series=' + encodeURIComponent('The Day of the Lord'), { waitUntil: 'networkidle0' });
  await sleep(500);
  const deep = await page.evaluate(() => ({
    visible: [...document.querySelectorAll('li[data-sermon]')].filter((li) => !li.hidden).length,
    series: document.querySelector('[data-filter-series]').value,
    status: document.querySelector('[data-filter-status]').textContent.trim(),
  }));
  ok('sermons: deep link ?series= prefilters', deep.visible > 0 && deep.series === 'The Day of the Lord', `${deep.visible} shown; "${deep.status}"`);

  ok('sermons: no JS errors', errors.length === 0, errors.join(' | '));
  await page.close();
}

// 5. Click-to-load embeds: nothing third-party loads until asked.
for (const [path, label, expectSrc] of [
  ['/where-we-gather/', 'map', 'google.com/maps'],
  ['/events/', 'calendar', 'calendar.google.com'],
]) {
  const { page, errors } = await visit(path);
  const before = await page.$$eval('iframe', (f) => f.length);
  await page.click('[data-embed-load]');
  await sleep(800);
  const after = await page.evaluate(() => ({
    iframes: [...document.querySelectorAll('iframe')].map((f) => ({ src: f.getAttribute('src'), title: f.getAttribute('title') })),
  }));
  ok(`embed (${label}): no iframe before click`, before === 0, String(before));
  ok(`embed (${label}): iframe injected on click`, after.iframes.length === 1 && after.iframes[0].src.includes(expectSrc) && Boolean(after.iframes[0].title), JSON.stringify(after.iframes));
  ok(`embed (${label}): no JS errors`, errors.length === 0, errors.join(' | '));
  await page.close();
}

// 6. Mobile menu at 375px toggles and lists all ten pages.
{
  const { page, errors } = await visit('/', { width: 375, height: 760 });
  const beforeOpen = await page.$eval('[data-mobile-nav]', (d) => d.open);
  await page.click('[data-mobile-nav] summary');
  await sleep(200);
  const state = await page.evaluate(() => {
    const d = document.querySelector('[data-mobile-nav]');
    const links = [...d.querySelectorAll('.mobile-nav__list a')].map((a) => a.getAttribute('href'));
    return { open: d.open, links, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  ok('mobile menu: opens', beforeOpen === false && state.open === true);
  ok('mobile menu: lists 10 page links', state.links.length === 10, `${state.links.length} links`);
  ok('mobile menu: no horizontal overflow', state.overflow <= 0, `${state.overflow}px`);
  ok('mobile menu: no JS errors', errors.length === 0, errors.join(' | '));
  await page.close();
}

// 7. 404 page served for unknown paths and search button opens dialog there.
{
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  const response = await page.goto(BASE + '/this-page-does-not-exist/', { waitUntil: 'domcontentloaded' });
  const heading = await page.$eval('h1', (h) => h.textContent.trim());
  ok('404: unknown path returns 404 status', response.status() === 404, `HTTP ${response.status()}`);
  ok('404: shows not-found heading', /404|not found|lost/i.test(heading), heading);
  await page.click('[data-search-open]');
  await sleep(200);
  const open = await page.$eval('dialog[data-search-dialog]', (d) => d.open);
  ok('404: search button opens search', open);
  await page.close();
}

await browser.close();
console.log(log.join('\n'));
if (failures.length) {
  console.log(`\n${failures.length} failure(s):`);
  for (const f of failures) console.log('  FAIL ' + f);
  process.exit(1);
}
console.log('\nqa-interact: all clear');
