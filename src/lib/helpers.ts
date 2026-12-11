import type { CollectionEntry } from 'astro:content';

export type WeekData = CollectionEntry<'weeks'>['data'];

export interface QuarterGroup {
  key: string;
  label: string;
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
 * Group sorted weeks by Quarter + Year (e.g. "Fall 2026") while preserving
 * reverse-chronological order.
 */
export function groupWeeksByQuarter(sortedWeeks: WeekData[]): QuarterGroup[] {
  const groups = new Map<string, QuarterGroup>();

  for (const week of sortedWeeks) {
    const year = /^\d{4}/.exec(week.date)?.[0] ?? '';
    const label = year ? `${week.quarter} ${year}` : week.quarter;
    const key = `${year}-${week.quarter}`;
    const existing = groups.get(key);
    if (existing) {
      existing.weeks.push(week);
    } else {
      groups.set(key, { key, label, weeks: [week] });
    }
  }

  return Array.from(groups.values());
}
