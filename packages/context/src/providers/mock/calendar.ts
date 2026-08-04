import type { CalendarEvent } from '@jarvis/shared';

import type { CalendarProvider } from '../types.js';

function atLocalTime(base: Date, hours: number, minutes: number): string {
  const date = new Date(base);
  date.setHours(hours, minutes, 0, 0);

  if (date.getTime() <= base.getTime()) {
    date.setDate(date.getDate() + 1);
  }

  return date.toISOString();
}

/** Mock calendar — no Google/Microsoft connection. */
export class MockCalendarProvider implements CalendarProvider {
  getUpcomingEvents(now: Date): CalendarEvent[] {
    return [
      {
        id: 'mock-event-standup',
        title: 'Team standup',
        startsAt: atLocalTime(now, 10, 0),
        endsAt: atLocalTime(now, 10, 30),
        location: 'Main room',
      },
      {
        id: 'mock-event-design',
        title: 'Design review',
        startsAt: atLocalTime(now, 14, 0),
        endsAt: atLocalTime(now, 15, 0),
      },
    ];
  }
}

export const mockCalendarProvider = new MockCalendarProvider();
