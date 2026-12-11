import type { CollectionEntry } from 'astro:content';

export type WeekData = CollectionEntry<'weeks'>['data'];
export type SessionData = CollectionEntry<'sessions'>['data'];

export interface DateGroup {
  date: string;
  label: string;
  quarter: WeekData['quarter'];
  weeks: WeekData[];
}

/**
 * Prefix internal paths (including Pages CMS `/images/...` outputs) with
 * Astro's configured `base` path so assets and routes work both on
 * GitHub Pages (`/<repo>/`) and on a custom root domain (`/`).
 */
export function withBase(target: string): string {
  if (!target) return import.meta.env.BASE_URL;
  if (/^(?:https?:|mailto:|tel:|#|data:)/i.test(target)) {
    return target;
  }

  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const clean = target.replace(/^\/+/, '');
  if (!clean) return base ? `${base}/` : '/';
  if (base && (target === base || target.startsWith(`${base}/`))) {
    return target;
  }
  return base ? `${base}/${clean}` : `/${clean}`;
}

/**
 * Format an ISO `YYYY-MM-DD` date in UTC so display dates never shift
 * across local timezones.
 */
export function formatClassDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  const [, y, m, d] = match;
  const dt = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

/**
 * Sort weekly logs newest date first; on the same date, order 1A before 1B.
 */
export function sortWeeksDesc(entries: CollectionEntry<'weeks'>[]): WeekData[] {
  return entries
    .map((entry) => entry.data)
    .sort((a, b) => {
      const dateDiff = b.date.localeCompare(a.date);
      if (dateDiff !== 0) return dateDiff;
      return a.session.localeCompare(b.session);
    });
}

/**
 * Return all class logs from the most recent date (handles both single-class
 * and same-day 1A + 1B sessions).
 */
export function getLatestDateWeeks(sortedWeeks: WeekData[]): WeekData[] {
  const latestDate = sortedWeeks[0]?.date;
  if (!latestDate) return [];
  return sortedWeeks.filter((week) => week.date === latestDate);
}

/**
 * Group sorted weekly logs by date (newest date first), nesting same-day
 * 1A and 1B classes under a single date heading.
 */
export function groupWeeksByDate(sortedWeeks: WeekData[]): DateGroup[] {
  const groups = new Map<string, DateGroup>();

  for (const week of sortedWeeks) {
    const existing = groups.get(week.date);
    if (existing) {
      existing.weeks.push(week);
    } else {
      groups.set(week.date, {
        date: week.date,
        label: formatClassDate(week.date),
        quarter: week.quarter,
        weeks: [week],
      });
    }
  }

  return Array.from(groups.values());
}

/**
 * Sort historical session playlists newest date first.
 */
export function sortSessionsDesc(
  entries: CollectionEntry<'sessions'>[]
): SessionData[] {
  return entries
    .map((entry) => entry.data)
    .sort((a, b) => b.date.localeCompare(a.date));
}
