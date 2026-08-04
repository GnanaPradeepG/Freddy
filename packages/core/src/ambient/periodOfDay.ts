import type { AnimationIntensity, PeriodOfDay } from '@jarvis/shared';

/** Hour boundaries for each ambient period (local time). */
export const PERIOD_BOUNDARIES: Record<PeriodOfDay, { start: number; end: number }> = {
  morning: { start: 5, end: 11 },
  afternoon: { start: 12, end: 16 },
  evening: { start: 17, end: 21 },
  night: { start: 22, end: 4 },
};

const PERIOD_ORDER: PeriodOfDay[] = ['night', 'morning', 'afternoon', 'evening'];

function hourInPeriod(hour: number, period: PeriodOfDay): boolean {
  const { start, end } = PERIOD_BOUNDARIES[period];

  if (start <= end) {
    return hour >= start && hour <= end;
  }

  return hour >= start || hour <= end;
}

/** Resolve the active period of day from a local timestamp. */
export function detectPeriodOfDay(date: Date): PeriodOfDay {
  const hour = date.getHours();

  for (const period of PERIOD_ORDER) {
    if (hourInPeriod(hour, period)) {
      return period;
    }
  }

  return 'night';
}

/** Default animation intensity for a period — calm at night, normal otherwise. */
export function animationIntensityForPeriod(period: PeriodOfDay): AnimationIntensity {
  switch (period) {
    case 'night':
      return 'subtle';
    case 'evening':
      return 'subtle';
    case 'morning':
    case 'afternoon':
      return 'normal';
  }
}
