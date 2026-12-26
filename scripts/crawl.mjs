// Polite harvest of puchong.cdpc.my (1 request/second, honest UA).
// Saves raw HTML under .cache/site and structured output to .cache/harvest.json.
import fs from 'node:fs/promises';
import path from 'node:path';
import * as cheerio from 'cheerio';

const ORIGIN = 'https://puchong.cdpc.my';
const UA = 'CDPCWebsiteBuild/1.0 (polite static-site rebuild; github.com/a212437/cdpcexample6)';
const OUT = path.resolve('.cache/site');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let requestCount = 0;

function safeName(urlPath) {
  return urlPath === '/' ? 'home' : urlPath.replace(/^\//, '').replace(/[^a-z0-9]+/gi, '_').slice(0, 120);
}

async function politeFetch(url) {
  if (requestCount > 0) await sleep(1050);
  requestCount++;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml' }, redirect: 'follow' });
      if (res.status === 429 || res.status >= 500) { await sleep(5000 * (attempt + 1)); continue; }
      return { status: res.status, url: res.url, html: await res.text() };
    } catch (err) {
      await sleep(3000 * (attempt + 1));
    }
  }
  return { status: 0, url, html: '' };
}

async function save(relPath, html) {
  const file = path.join(OUT, safeName(relPath) + '.html');
  await fs.writeFile(file, html);
}

const seen = new Set();
const queue = ['/'];
const pages = [];
const skippedSermonPages = [];

function normalise(href, current) {
  if (!href) return null;
  if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) return null;
  let u;
  try { u = new URL(href, ORIGIN + current); } catch { return null; }
  if (u.origin !== ORIGIN) return null;
  let p = u.pathname.replace(/^\/index\.php(?=\/|$)/, '') || '/';
  if (/^\/(sites|themes|core|modules)\//.test(p)) return null;
  if (/\/(logout|user\/login|user\/register|search\/node)/.test(p)) return null;
  return p + u.search;
}

async function crawlSite() {
  await fs.mkdir(OUT, { recursive: true });
  while (queue.length) {
    const rel = queue.shift();
    if (seen.has(rel)) continue;
    seen.add(rel);
    // Individual sermon nodes are harvested from the archive; skip HTML fetch.
    if (/^\/sermon\/\d{4}\/\d{2}\/\d{2}\/\d+/.test(rel)) { skippedSermonPages.push(rel); continue; }
    if (/^\/sermon\?page=/.test(rel)) { queue.push('/sermon'); continue; }
    const url = ORIGIN + rel;
    const r = await politeFetch(url);
    if (r.status !== 200 || !r.html) { pages.push({ url, path: rel, status: r.status, error: true }); continue; }
    await save(rel, r.html);
    const $ = cheerio.load(r.html);
    const title = $('title').first().text().trim();
    const desc = $('meta[name="description"]').attr('content') || '';
    // Content text from Drupal content region (fallback body)
    const content = $('.region-content').length ? $('.region-content') : $('body');
    const imgs = $('img').map((i, e) => ({ src: $(e).attr('src'), alt: $(e).attr('alt') || '', cls: $(e).attr('class') || '' })).get();
    const iframes = $('iframe').map((i, e) => ({ src: $(e).attr('src'), title: $(e).attr('title') || '' })).get();
    const links = $('a').map((i, e) => $(e).attr('href')).get();
    pages.push({ url, path: rel, status: r.status, title, desc, imgs, iframes, text: content.text().replace(/\s+/g, ' ').trim(), htmlFile: safeName(rel) + '.html' });
    console.log(`[${pages.length}] ${rel} (${r.html.length}b)`);
    for (const l of links) {
      const n = normalise(l, rel);
      if (!n) continue;
      const base = n.split('?')[0];
      if (/\?order=/.test(n)) continue;
      if (/^\/sermon\/\d{4}\//.test(base)) {
        // remember that sermon exists, but no fetch
        continue;
      }
      if (!seen.has(n) && !queue.includes(n)) queue.push(n);
    }
  }
}

async function crawlSermons() {
  const sermons = new Map();
  let page = 0;
  let emptyStreak = 0;
  for (; page < 60; page++) {
    const rel = page === 0 ? '/sermon' : `/sermon?page=${page}`;
    let html;
    if (page === 0 && seen.has('/sermon')) {
      html = await fs.readFile(path.join(OUT, safeName('/sermon') + '.html'), 'utf8');
    } else {
      const r = await politeFetch(ORIGIN + rel);
      if (r.status !== 200) { console.log('sermon page', page, 'status', r.status); break; }
      html = r.html;
      await save(rel, html);
    }
    const $ = cheerio.load(html);
    let rows = 0;
    $('table tbody tr').each((i, tr) => {
      const $tr = $(tr);
      const link = $tr.find('.views-field-title a').first();
      const href = link.attr('href') || '';
      if (!href.includes('/sermon/')) return;
      const dateRaw = $tr.find('time').attr('datetime') || $tr.find('.views-field-field-date').text().trim();
      const title = link.text().replace(/\s+/g, ' ').trim();
      const scripture = $tr.find('.views-field-field-scripture').text().replace(/\s+/g, ' ').trim();
      const preacher = $tr.find('.views-field-field-preacher').text().replace(/\s+/g, ' ').trim();
      const spotify = $tr.find('.views-field-field-audio-url a').attr('href') || '';
      const url = new URL(href, ORIGIN);
      const canonical = ORIGIN + url.pathname.replace(/^\/index\.php/, '');
      const date = new Date(dateRaw).toISOString().slice(0, 10);
      if (!sermons.has(canonical)) sermons.set(canonical, { url: canonical, date, title, scripture, preacher, spotify });
      rows++;
    });
    console.log(`sermon page ${page}: ${rows} rows, total ${sermons.size}`);
    if (rows === 0) { emptyStreak++; if (emptyStreak >= 1) break; }
    // stop if pager has no further page link and page > 0
    const pagerLinks = $('ul.pagination a, .pager a').map((i, e) => $(e).attr('href')).get().join(' ');
    if (page > 0 && rows < 20) break;
  }
  return [...sermons.values()].sort((a, b) => b.date.localeCompare(a.date));
}

await crawlSite();
const sermons = await crawlSermons();
const leaders = pages.filter((p) => /^\/who\/leadership\//.test(p.path));
const result = { harvestedAt: new Date().toISOString(), source: ORIGIN, pages, leaders, sermonCount: sermons.length, sermons };
await fs.writeFile('.cache/harvest.json', JSON.stringify(result, null, 2));
console.log(`DONE: ${pages.length} pages, ${leaders.length} leaders, ${sermons.length} sermons, ${requestCount} requests`);
