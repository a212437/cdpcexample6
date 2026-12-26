// Shared site constants and small helpers. Everything that needs the base path
// or the canonical origin goes through here.
export const SITE = 'https://a212437.github.io';
export const BASE = '/cdpcexample6/';
export const CHURCH_NAME = 'City Discipleship Presbyterian Church';
export const CHURCH_SHORT = 'CDPC Puchong';

/** Internal link with the project base path applied. Pass paths without a leading slash. */
export function href(path = ''): string {
  const clean = path.replace(/^\/+/, '');
  return BASE + clean;
}

/** Absolute canonical URL on the live origin. */
export function canonical(path = ''): string {
  return new URL(href(path), SITE).href;
}

/** Absolute URL for a file in /public. */
export function assetUrl(file: string): string {
  return canonical(file.replace(/^\/+/, ''));
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** Format an ISO date (YYYY-MM-DD) without timezone drift. */
export function formatDate(iso: string, style: 'long' | 'medium' | 'day' = 'long'): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const month = MONTHS[m - 1];
  if (style === 'day') return String(d);
  if (style === 'medium') return `${d} ${month.slice(0, 3)} ${y}`;
  return `${d} ${month} ${y}`;
}

export function monthName(iso: string): string {
  const [, m] = iso.split('-').map(Number);
  return m ? MONTHS[m - 1] : '';
}

export function yearOf(iso: string): string {
  return (iso || '').slice(0, 4);
}

/** Escape JSON-LD for safe inline embedding. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/** Normalise an ISO date for <time datetime>. */
export function iso(isoDate: string): string {
  return isoDate;
}

export function initials(name: string): string {
  return name
    .replace(/^(Pastor|Elder|Deacon)\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

export function plural(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count === 1 ? one : many}`;
}
