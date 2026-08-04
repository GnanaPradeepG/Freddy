import type { CalendarEvent } from '@jarvis/shared';

import type { CalendarProvider, ProviderPatch } from '../../context/Provider.js';
import { atLocalTime } from '../../time/formatTime.js';

/** Mock calendar — no Google/Microsoft connection. */
export class MockCalendarProvider implements CalendarProvider {
  readonly id = 'mock.calendar';
  readonly pollIntervalMs = 60_000;

  getUpcomingEvents(now: Date): CalendarEvent[] {
    return [
      {
        id: 'mock-event-design',
        title: 'Design Review',
        startsAt: atLocalTime(now, 9, 30),
        endsAt: atLocalTime(now, 10, 30),
        location: 'Main room',
      },
      {
        id: 'mock-event-client',
        title: 'Client Meeting',
        startsAt: atLocalTime(now, 11, 0),
        endsAt: atLocalTime(now, 12, 0),
      },
    ];
  }

  fetch(now: Date): ProviderPatch {
    return { upcomingEvents: this.getUpcomingEvents(now) };
  }
}

export const mockCalendarProvider = new MockCalendarProvider();
