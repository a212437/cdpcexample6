import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { canonical } from '@/lib/site';

const STATIC_PAGES: { path: string; priority: string }[] = [
  { path: '', priority: '1.0' },
  { path: 'who-we-are/', priority: '0.8' },
  { path: 'what-we-believe/', priority: '0.8' },
  { path: 'leadership/', priority: '0.7' },
  { path: 'sermons/', priority: '0.9' },
  { path: 'news/', priority: '0.6' },
  { path: 'contact/', priority: '0.8' },
  { path: 'worship/', priority: '0.8' },
  { path: 'events/', priority: '0.8' },
  { path: 'where-we-gather/', priority: '0.9' },
  { path: 'childrens-library/', priority: '0.7' },
  { path: 'privacy/', priority: '0.2' },
];

type Entry = { loc: string; lastmod?: string; priority: string };

export const GET: APIRoute = async () => {
  const sermons = (await getCollection('sermons')).sort((a, b) => b.data.date.localeCompare(a.data.date));
  const people = (await getCollection('people')).sort((a, b) => a.data.order - b.data.order);

  const entries: Entry[] = [
    ...STATIC_PAGES.map((page) => ({ loc: canonical(page.path), priority: page.priority })),
    ...people.map((person) => ({
      loc: canonical(`leadership/${person.data.pathSlug}/`),
      priority: '0.5',
    })),
    ...sermons.map((sermon) => ({
      loc: canonical(`sermons/${sermon.data.slug}/`),
      lastmod: sermon.data.date,
      priority: '0.4',
    })),
  ];

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map((entry) =>
      [
        '  <url>',
        `    <loc>${entry.loc}</loc>`,
        ...(entry.lastmod ? [`    <lastmod>${entry.lastmod}</lastmod>`] : []),
        `    <priority>${entry.priority}</priority>`,
        '  </url>',
      ].join('\n'),
    ),
    '</urlset>',
    '',
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
