import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const sermons = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/sermons' }),
  schema: z.object({
    id: z.string(),
    slug: z.string(),
    title: z.string(),
    displayTitle: z.string(),
    date: z.string(),
    scripture: z.string(),
    books: z.array(z.string()),
    preacher: z.string(),
    preacherRaw: z.string(),
    series: z.string(),
    seriesSlug: z.string(),
    audioUrl: z.string(),
    audioPlatform: z.enum(['spotify', 'anchor', 'drive', 'web', 'none']),
    source: z.string(),
  }),
});

const people = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/people' }),
  schema: z.object({
    slug: z.string(),
    pathSlug: z.string(),
    name: z.string(),
    role: z.string(),
    group: z.string(),
    order: z.number(),
    bioHtml: z.string(),
    bioText: z.string(),
    source: z.string(),
  }),
});

const events = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/events' }),
  schema: z.object({
    slug: z.string(),
    title: z.string(),
    kind: z.string(),
    schedule: z.string(),
    time: z.string(),
    description: z.string(),
    location: z.string(),
    source: z.string(),
    calendarUrl: z.string().optional(),
    externalUrl: z.string().optional(),
    recurrence: z.object({
      type: z.string(),
      weekday: z.number().optional(),
      time: z.string(),
    }),
  }),
});

const news = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/news' }),
  schema: z.object({
    slug: z.string(),
    title: z.string(),
    type: z.string(),
    date: z.string(),
    summary: z.string(),
    cta: z.string(),
    url: z.string(),
    source: z.string(),
  }),
});

export const collections = { sermons, people, events, news };
