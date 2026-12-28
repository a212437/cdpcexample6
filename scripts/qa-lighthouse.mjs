// Local QA: runs Lighthouse (mobile by default) against the built preview site.
//   node scripts/qa-lighthouse.mjs [base=http://localhost:4321/cdpcexample6] [desktop]
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const base = process.argv[2] ?? 'http://localhost:4321/cdpcexample6';
const desktop = process.argv.includes('desktop');
const outDir = path.resolve('.cache/lh');
fs.mkdirSync(outDir, { recursive: true });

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

const cli = path.resolve('node_modules/lighthouse/cli/index.js');
const rows = [];
let failed = null;

for (const [urlPath, name] of pages) {
  const out = path.join(outDir, `${name}-${desktop ? 'desktop' : 'mobile'}.json`);
  const args = [
    cli,
    base + urlPath,
    '--only-categories=performance,accessibility,best-practices,seo',
    '--output=json',
    `--output-path=${out}`,
    '--quiet',
    '--chrome-flags=--headless=new --no-sandbox',
    ...(desktop ? ['--preset=desktop'] : []),
  ];
  const res = spawnSync(process.execPath, args, {
    stdio: ['ignore', 'ignore', 'pipe'],
    env: { ...process.env, CHROME_PATH: 'C:/Program Files/Google/Chrome/Application/chrome.exe' },
    encoding: 'utf8',
  });
  if (!fs.existsSync(out)) {
    failed = `${name}: lighthouse produced no report (${res.stderr?.slice(-300)})`;
    break;
  }
  const r = JSON.parse(fs.readFileSync(out, 'utf8'));
  const score = (k) => Math.round((r.categories[k]?.score ?? 0) * 100);
  const a = (k) => r.audits[k]?.displayValue ?? '';
  const row = {
    page: name,
    perf: score('performance'),
    a11y: score('accessibility'),
    bp: score('best-practices'),
    seo: score('seo'),
    lcp: a('largest-contentful-paint'),
    cls: a('cumulative-layout-shift'),
    tbt: a('total-blocking-time'),
    fcp: a('first-contentful-paint'),
    si: a('speed-index'),
  };
  rows.push(row);
  const failing = [];
  for (const cat of ['performance', 'accessibility', 'best-practices', 'seo']) {
    for (const ref of r.categories[cat]?.auditRefs ?? []) {
      const au = r.audits[ref.id];
      if (au && au.score !== null && au.score < 1 && au.scoreDisplayMode !== 'informative' && au.scoreDisplayMode !== 'manual' && au.scoreDisplayMode !== 'notApplicable') {
        failing.push(`${cat}:${ref.id}=${au.score}`);
      }
    }
  }
  console.log(
    `${name.padEnd(18)} perf ${String(row.perf).padStart(3)}  a11y ${String(row.a11y).padStart(3)}  bp ${String(row.bp).padStart(3)}  seo ${String(row.seo).padStart(3)}  | LCP ${row.lcp}  CLS ${row.cls}  TBT ${row.tbt}  FCP ${row.fcp}  SI ${row.si}` +
      (failing.length ? `\n   failing audits: ${failing.join(', ')}` : ''),
  );
}

if (failed) {
  console.error(failed);
  process.exit(1);
}
const min = (k) => Math.min(...rows.map((r) => r[k]));
console.log(`\nmin scores: perf ${min('perf')}, a11y ${min('a11y')}, best-practices ${min('bp')}, seo ${min('seo')}`);
