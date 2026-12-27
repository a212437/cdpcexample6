// Local QA: crawls the built site in dist/ and checks links, assets, and content rules.
//   node scripts/check-site.mjs
import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';

const BASE = '/cdpcexample6/';
const DIST = path.resolve('dist');
const problems = [];
const notes = [];

const FORBIDDEN = [
  'plan your visit',
  'your first sunday, made simple',
  'the shape of a sunday',
  'everything else you might wonder',
  'ordinary people, following jesus.',
  'finding the room',
  'before you come',
  'you are welcome, really',
  'the best introductions happen in person',
];

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const files = walk(DIST);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const fileSet = new Set(files.map((f) => '/' + path.relative(DIST, f).split(path.sep).join('/')));

function resolveInternal(href) {
  // Strip base, query, hash, and decode percent-encoding.
  let p = decodeURIComponent(href.split('#')[0].split('?')[0]);
  if (!p.startsWith(BASE)) return null;
  p = '/' + p.slice(BASE.length);
  if (p.endsWith('/')) p += 'index.html';
  return p;
}

const stats = { pages: 0, internalLinks: 0, assets: 0, externalLinks: 0 };

for (const file of htmlFiles) {
  stats.pages += 1;
  const rel = '/' + path.relative(DIST, file).split(path.sep).join('/');
  const html = fs.readFileSync(file, 'utf8');
  const $ = cheerio.load(html);

  if ($('html').attr('lang') !== 'en-MY') problems.push(`${rel}: html lang is "${$('html').attr('lang')}"`);
  if (!$('title').text().trim()) problems.push(`${rel}: missing <title>`);
  const desc = $('meta[name="description"]').attr('content') ?? '';
  if (!desc.trim()) problems.push(`${rel}: missing meta description`);
  const canonical = $('link[rel="canonical"]').attr('href') ?? '';
  const is404 = rel === '/404.html';
  if (!is404 && !canonical.startsWith('https://a212437.github.io/cdpcexample6/')) problems.push(`${rel}: canonical missing or off-site (${canonical})`);
  const h1s = $('h1').length;
  if (h1s !== 1) problems.push(`${rel}: has ${h1s} <h1> elements`);

  // Forbidden copy (visible text).
  const text = $('body').text().toLowerCase().replace(/\s+/g, ' ');
  for (const phrase of FORBIDDEN) {
    if (text.includes(phrase)) problems.push(`${rel}: contains forbidden phrase "${phrase}"`);
  }

  // Links.
  $('a[href]').toArray().forEach((el) => {
    const href = $(el).attr('href') ?? '';
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
    if (href.startsWith(BASE)) {
      stats.internalLinks += 1;
      const target = resolveInternal(href);
      if (!target || !fileSet.has(target)) problems.push(`${rel}: broken internal link ${href}`);
    } else if (/^https?:\/\//.test(href)) {
      stats.externalLinks += 1;
      if ($(el).attr('target') === '_blank') {
        const relAttr = $(el).attr('rel') ?? '';
        if (!relAttr.includes('noopener')) problems.push(`${rel}: target=_blank without rel=noopener on ${href}`);
        if (!$(el).text().toLowerCase().includes('new tab') && !$(el).attr('aria-label')?.includes('new tab')) {
          problems.push(`${rel}: target=_blank without new-tab notice on ${href}`);
        }
      }
    } else {
      problems.push(`${rel}: unexpected link target ${href}`);
    }
  });

  // Assets.
  $('img').toArray().forEach((el) => {
    const src = $(el).attr('src') ?? '';
    if (/^https?:\/\//.test(src)) problems.push(`${rel}: hotlinked image ${src}`);
    if (!src.startsWith(BASE) && !src.startsWith('data:')) problems.push(`${rel}: img src outside base ${src}`);
    if (src.startsWith(BASE)) {
      stats.assets += 1;
      if (!fileSet.has(resolveInternal(src))) problems.push(`${rel}: missing image ${src}`);
    }
    if (!$(el).attr('width') || !$(el).attr('height')) problems.push(`${rel}: img without width/height (${src})`);
    if (!$(el).attr('alt') && $(el).attr('alt') !== '') problems.push(`${rel}: img without alt (${src})`);
  });

  $('script[src]').toArray().forEach((el) => {
    const src = $(el).attr('src') ?? '';
    if (/^https?:\/\//.test(src)) problems.push(`${rel}: third-party script ${src}`);
    else if (src.startsWith(BASE)) {
      stats.assets += 1;
      if (!fileSet.has(resolveInternal(src))) problems.push(`${rel}: missing script ${src}`);
    } else if (src.startsWith('/')) {
      problems.push(`${rel}: script outside base ${src}`);
    }
  });

  $('link[rel="stylesheet"]').toArray().forEach((el) => {
    const href = $(el).attr('href') ?? '';
    if (/^https?:\/\//.test(href)) problems.push(`${rel}: third-party stylesheet ${href}`);
    else if (href.startsWith(BASE)) {
      stats.assets += 1;
      if (!fileSet.has(resolveInternal(href))) problems.push(`${rel}: missing stylesheet ${href}`);
    }
  });

  $('link[rel="preload"]').toArray().forEach((el) => {
    const href = $(el).attr('href') ?? '';
    if (href.startsWith(BASE)) {
      stats.assets += 1;
      if (!fileSet.has(resolveInternal(href))) problems.push(`${rel}: missing preload ${href}`);
    }
  });

  // Inline or embedded third-party runtime.
  if (/fonts\.googleapis|fonts\.gstatic|googletagmanager|google-analytics|gtag\(|fbq\(/.test(html)) {
    problems.push(`${rel}: references a third-party font or analytics service`);
  }
  if (/<iframe(?![^>]*data-src=)/.test(html)) problems.push(`${rel}: iframe not behind click-to-load`);
  $('iframe').toArray().forEach((el) => {
    if (!$(el).attr('title')) problems.push(`${rel}: iframe without title`);
  });

  // JSON-LD validity.
  $('script[type="application/ld+json"]').toArray().forEach((el) => {
    try {
      JSON.parse($(el).text());
    } catch {
      problems.push(`${rel}: invalid JSON-LD`);
    }
  });
}

// Check CSS assets referenced from dist CSS (fonts, images).
const cssFiles = files.filter((f) => f.endsWith('.css'));
let cssRefs = 0;
for (const file of cssFiles) {
  const css = fs.readFileSync(file, 'utf8');
  for (const m of css.matchAll(/url\((['"]?)([^)'"]+)\1\)/g)) {
    const url = m[2];
    if (url.startsWith('data:')) continue;
    if (/^https?:\/\//.test(url)) {
      problems.push(`${path.relative(DIST, file)}: remote asset ${url}`);
      continue;
    }
    cssRefs += 1;
    const clean = url.split('#')[0].split('?')[0];
    const target = clean.startsWith(BASE)
      ? resolveInternal(clean)
      : path.posix.join('/' + path.relative(DIST, path.dirname(file)).split(path.sep).join('/') + '/', clean);
    if (!fileSet.has(decodeURIComponent(target))) problems.push(`${path.relative(DIST, file)}: missing css asset ${url}`);
  }
}

// Pagefind output, sitemap, robots.
if (!fs.existsSync(path.join(DIST, 'pagefind', 'pagefind.js'))) problems.push('pagefind bundle missing');
if (!fs.existsSync(path.join(DIST, 'sitemap.xml'))) problems.push('sitemap.xml missing');
if (!fs.existsSync(path.join(DIST, 'robots.txt'))) problems.push('robots.txt missing');

// Sitemap URLs resolve to built pages.
if (fs.existsSync(path.join(DIST, 'sitemap.xml'))) {
  const sm = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
  const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  for (const loc of locs) {
    const pathname = new URL(loc).pathname;
    const target = resolveInternal(pathname);
    if (!target || !fileSet.has(target)) problems.push(`sitemap: ${loc} has no built page`);
  }
  notes.push(`sitemap: ${locs.length} URLs`);
}

notes.unshift(
  `pages: ${stats.pages}, internal links: ${stats.internalLinks}, external links: ${stats.externalLinks}, html assets: ${stats.assets}, css url() refs: ${cssRefs}`,
);

console.log(notes.join('\n'));
if (problems.length) {
  console.log(`\n${problems.length} problem(s):`);
  for (const p of problems) console.log('  - ' + p);
  process.exit(1);
}
console.log('check-site: all clear');
