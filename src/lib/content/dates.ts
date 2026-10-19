/** Calendar day, stable for date-only values parsed as UTC midnight. */
export function formatDate(value: Date): string {
  return value.toISOString().slice(0, 10);
}

/** "yesterday", "2 days ago", "3 weeks ago" from a `YYYY-MM-DD` calendar day. */
export function relativeDay(isoDate: string, now = new Date()): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  const then = Date.UTC(year, month - 1, day);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((then - today) / 86_400_000);
  const auto = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  if (Math.abs(days) < 7) return auto.format(days, 'day');
  const exact = new Intl.RelativeTimeFormat('en', { numeric: 'always' });
  if (Math.abs(days) < 30) return exact.format(Math.round(days / 7), 'week');
  if (Math.abs(days) < 365) return exact.format(Math.round(days / 30), 'month');
  return exact.format(Math.round(days / 365), 'year');
}
