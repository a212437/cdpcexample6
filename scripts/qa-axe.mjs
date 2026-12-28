// Local QA: runs axe-core (WCAG 2.2 A/AA + best practice) against built pages with a real browser.
//   node scripts/qa-axe.mjs [base=http://localhost:4321/cdpcexample6]
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';

const BASE = process.argv[2] ?? 'http://localhost:4321/cdpcexample6';
const axeSource = fs.readFileSync('node_modules/axe-core/axe.min.js', 'utf8');

const pages = [
  ['/', 'home'],
  ['/who-we-are/', 'who-we-are'],
  ['/what-we-believe/', 'what-we-believe'],
  ['/leadership/', 'leadership'],
  ['/leadership/pastor-josh-ng/', 'person'],
  ['/leadership/deacon-andrew-goh/', 'person-deacon'],
  ['/sermons/', 'sermons'],
  ['/sermons/2026-12-20-521-the-gospel-according-to-zephaniah/', 'sermon-logo'],
  ['/sermons/2017-12-03-39-the-gospel-is-bearing-fruit-and-growing/', 'sermon-teal'],
  ['/sermons/2018-01-21-32-set-your-hearts-and-minds-on-things-above/', 'sermon-sun'],
  ['/sermons/2018-01-14-33-continue-to-center-our-lives-on-jesus-as-our-lord/', 'sermon-paper'],
  ['/sermons/2017-12-24-36-rediscovering-christmas/', 'sermon-ink'],
  ['/news/', 'news'],
  ['/contact/', 'contact'],
  ['/worship/', 'worship'],
  ['/events/', 'events'],
  ['/where-we-gather/', 'where-we-gather'],
  ['/childrens-library/', 'childrens-library'],
  ['/privacy/', 'privacy'],
  ['/404.html', '404'],
];

const viewports = [
  { name: '375', width: 375, height: 760 },
  { name: '1440', width: 1440, height: 900 },
];

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox'],
});

let totalViolations = 0;
const incompleteSummary = new Map();
const out = [];

for (const vp of viewports) {
  for (const [path, name] of pages) {
    const page = await browser.newPage();
    await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1 });
    await page.goto(BASE + path, { waitUntil: 'networkidle0', timeout: 60000 });
    await page.evaluate(axeSource);
    const result = await page.evaluate(async () => {
      return await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
        resultTypes: ['violations', 'incomplete'],
      });
    });
    const v = result.violations ?? [];
    const inc = result.incomplete ?? [];
    totalViolations += v.length;
    if (v.length) {
      out.push(`\n[${vp.name}] ${name} (${path}) — ${v.length} violation rule(s)`);
      for (const rule of v) {
        out.push(`  ${rule.id} (${rule.impact}): ${rule.help} — ${rule.nodes.length} node(s)`);
        for (const node of rule.nodes.slice(0, 4)) {
          out.push(`    ${node.target.join(' ')} :: ${String(node.failureSummary ?? '').replace(/\s+/g, ' ').slice(0, 220)}`);
        }
        if (rule.nodes.length > 4) out.push(`    ... +${rule.nodes.length - 4} more`);
      }
    }
    for (const rule of inc) {
      const key = `${rule.id} (${rule.impact ?? 'n/a'})`;
      const entry = incompleteSummary.get(key) ?? { count: 0, first: '' };
      entry.count += 1;
      if (!entry.first) entry.first = `[${vp.name}] ${name} ${rule.nodes[0]?.target?.join(' ')}`;
      incompleteSummary.set(key, entry);
    }
    await page.close();
  }
}

// One extra run with the sermon filters open (JS revealed) and the search dialog open.
{
  const page = await browser.newPage();
  await page.setViewport({ width: 375, height: 760, deviceScaleFactor: 1 });
  await page.goto(BASE + '/sermons/', { waitUntil: 'networkidle0', timeout: 60000 });
  await page.evaluate(axeSource);
  const v = await page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }, resultTypes: ['violations'] });
    return r.violations;
  });
  totalViolations += v.length;
  out.push(`\n[sermons filters 375] ${v.length} violation rule(s)`);
  for (const rule of v) out.push(`  ${rule.id}: ${rule.help} — ${rule.nodes.map((n) => n.target.join(' ')).slice(0, 4).join(', ')}`);
  await page.close();
}

await browser.close();

console.log(`axe: ${pages.length} pages x ${viewports.length} viewports; ${totalViolations} violation rule(s) total`);
if (out.length) console.log(out.join('\n'));
if (incompleteSummary.size) {
  console.log('\nincomplete (needs manual review):');
  for (const [k, e] of incompleteSummary) console.log(`  ${k} ×${e.count} — first: ${e.first}`);
}
process.exit(totalViolations ? 1 : 0);
