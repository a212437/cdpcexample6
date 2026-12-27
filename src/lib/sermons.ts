// Sermon helpers shared by the archive, detail pages and home page.
export type AudioPlatform = 'spotify' | 'anchor' | 'drive' | 'web' | 'none';

/** Canonical order of the scripture books that appear in the archive. */
export const BOOK_ORDER = [
  'Genesis',
  'Exodus',
  'Deuteronomy',
  '1 Kings',
  '2 Kings',
  'Nehemiah',
  'Esther',
  'Psalm',
  'Proverbs',
  'Ecclesiastes',
  'Isaiah',
  'Lamentations',
  'Daniel',
  'Hosea',
  'Habakkuk',
  'Haggai',
  'Zephaniah',
  'Malachi',
  'Matthew',
  'Mark',
  'Luke',
  'John',
  'Acts',
  'Romans',
  '1 Corinthians',
  '2 Corinthians',
  'Galatians',
  'Ephesians',
  'Philippians',
  'Colossians',
  '1 Thessalonians',
  '1 Timothy',
  '2 Timothy',
  'Titus',
  'Philemon',
  'Hebrews',
  '1 Peter',
  '1 John',
  '3 John',
  'Jude',
  'Revelation',
];

const bookIndex = new Map(BOOK_ORDER.map((book, index) => [book, index]));

export function bookRank(book: string): number {
  return bookIndex.get(book) ?? BOOK_ORDER.length;
}

/** Honest audio labels: only Spotify domains are called Spotify. */
export function audioLabel(platform: AudioPlatform): string {
  if (platform === 'spotify') return 'Listen on Spotify';
  if (platform === 'none') return '';
  return 'Listen to the audio';
}

export function platformLabel(platform: AudioPlatform): string {
  switch (platform) {
    case 'spotify':
      return 'Spotify';
    case 'drive':
      return 'Google Drive';
    case 'anchor':
      return 'Anchor';
    case 'web':
      return 'Web link';
    default:
      return 'No link on the source site';
  }
}

/** House typography: turn en/em dashes in source references into hyphens. */
export function cleanText(text: string): string {
  return text.replace(/\s*[\u2013\u2014]\s*/g, '-').replace(/\s+/g, ' ').trim();
}

const WAYS = ['forest', 'teal', 'sun', 'logo', 'ink', 'paper'] as const;
export type Colourway = (typeof WAYS)[number];

/** Deterministic series colourway for sermon sleeves. */
export function colourway(key: string): Colourway {
  const clean = key.trim().toLowerCase() || 'standalone';
  let hash = 7;
  for (let i = 0; i < clean.length; i += 1) {
    hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
  }
  return WAYS[hash % WAYS.length];
}

export function preacherQuery(preacher: string): string {
  return `sermons/?preacher=${encodeURIComponent(preacher)}`;
}

export function seriesQuery(series: string): string {
  return `sermons/?series=${encodeURIComponent(series)}`;
}
