import type { CalendarEvent } from '@jarvis/shared';

import { BaseProvider } from '../../context/BaseProvider.js';
import type { CalendarProvider, ProviderPatch } from '../../context/Provider.js';
import { atLocalTime } from '../../time/formatTime.js';

/** Mock calendar — no Google/Microsoft connection. */
export class MockCalendarProvider extends BaseProvider implements CalendarProvider {
  private events: CalendarEvent[] | null = null;
  private cleared = false;

  constructor() {
    super({
      id: 'mock.calendar',
      name: 'Calendar Mock Provider',
      type: 'mock',
      mode: 'mock',
      capabilities: ['calendar'],
      version: '0.1.0',
      icon: 'C',
      pollIntervalMs: 60_000,
    });
  }

  getUpcomingEvents(now: Date): CalendarEvent[] {
    if (this.cleared) {
      return [];
    }

    if (this.events) {
      return this.events.map((event) => ({ ...event }));
    }

    return this.defaultEvents(now);
  }

  /** Replace upcoming events (diagnostics only). */
  setEvents(events: CalendarEvent[]): void {
    this.cleared = false;
    this.events = events.map((event) => ({ ...event }));
  }

  /** Clear all upcoming events. */
  clearEvents(): void {
    this.cleared = true;
    this.events = [];
  }

  /** Restore built-in fixture events. */
  resetEvents(): void {
    this.cleared = false;
    this.events = null;
  }

  /**
   * Inject a meeting starting in ~10 minutes from `now`.
   * Useful for meeting-context demos.
   */
  simulateUpcomingMeeting(now: Date = new Date()): void {
    const starts = new Date(now.getTime() + 10 * 60_000);
    const ends = new Date(starts.getTime() + 30 * 60_000);

    this.setEvents([
      {
        id: 'mock-event-simulated',
        title: 'Simulated Standup',
        startsAt: starts.toISOString(),
        endsAt: ends.toISOString(),
        location: 'Debug Room',
      },
    ]);
  }

  protected readPatch(now: Date): ProviderPatch {
    return { upcomingEvents: this.getUpcomingEvents(now) };
  }

  private defaultEvents(now: Date): CalendarEvent[] {
    return [
      {
        id: 'mock-event-design',
        title: 'Design Review',
        startsAt: atLocalTime(now, 9, 30),
        endsAt: atLocalTime(now, 10, 15),
        location: 'Microsoft Teams',
        platform: 'Microsoft Teams',
        durationLabel: '45 min',
      },
      {
        id: 'mock-event-client',
        title: 'Client Meeting',
        startsAt: atLocalTime(now, 11, 0),
        endsAt: atLocalTime(now, 12, 0),
      },
    ];
  }
}

export const mockCalendarProvider = new MockCalendarProvider();
