export interface FormatTimeOptions {
  locale?: string;
  format24h?: boolean;
  showSeconds?: boolean;
}

/** Display-ready clock string from a Date. */
export function formatCurrentTime(now: Date, options: FormatTimeOptions = {}): string {
  const { locale, format24h = false, showSeconds = false } = options;

  return now.toLocaleTimeString(locale, {
    hour: 'numeric',
    minute: '2-digit',
    second: showSeconds ? '2-digit' : undefined,
    hour12: !format24h,
  });
}

/** Display-ready calendar date string from a Date. */
export function formatCurrentDate(now: Date, locale?: string): string {
  return now.toLocaleDateString(locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

/** Compact date paired with the clock — e.g. "Wednesday · 12 August". */
export function formatCompactDate(now: Date, locale?: string): string {
  const weekday = now.toLocaleDateString(locale, { weekday: 'long' });
  const dayMonth = now.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
  });

  return `${weekday} · ${dayMonth}`;
}

/** Short time label for status messages (e.g. "9:30 AM"). */
export function formatEventTime(iso: string, locale?: string): string {
  return new Date(iso).toLocaleTimeString(locale, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Build an ISO timestamp for today at hours:minutes in local time.
 * Rolls to tomorrow when that wall-clock time has already passed.
 */
export function atLocalTime(base: Date, hours: number, minutes: number): string {
  const date = new Date(base);
  date.setHours(hours, minutes, 0, 0);

  if (date.getTime() <= base.getTime()) {
    date.setDate(date.getDate() + 1);
  }

  return date.toISOString();
}
