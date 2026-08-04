import type { AmbientPeriod } from './types.js';

/** Hour boundaries for each ambient period (local time). */
export const PERIOD_BOUNDARIES: Record<AmbientPeriod, { start: number; end: number }> = {
  morning: { start: 5, end: 11 },
  afternoon: { start: 12, end: 16 },
  evening: { start: 17, end: 21 },
  night: { start: 22, end: 4 },
};

const PERIOD_ORDER: AmbientPeriod[] = ['night', 'morning', 'afternoon', 'evening'];

function hourInPeriod(hour: number, period: AmbientPeriod): boolean {
  const { start, end } = PERIOD_BOUNDARIES[period];

  if (start <= end) {
    return hour >= start && hour <= end;
  }

  return hour >= start || hour <= end;
}

/** Resolve the active ambient period from a local timestamp. */
export function detectAmbientPeriod(date: Date): AmbientPeriod {
  const hour = date.getHours();

  for (const period of PERIOD_ORDER) {
    if (hourInPeriod(hour, period)) {
      return period;
    }
  }

  return 'night';
}

/** Human-readable greeting for a period. */
export function greetingForPeriod(period: AmbientPeriod): string {
  switch (period) {
    case 'morning':
      return 'Good Morning';
    case 'afternoon':
      return 'Good Afternoon';
    case 'evening':
      return 'Good Evening';
    case 'night':
      return 'Good Night';
  }
}
