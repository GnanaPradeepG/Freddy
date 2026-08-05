import type { CalendarEvent } from '@jarvis/shared';

import { BaseProvider } from '../../context/BaseProvider.js';
import type { CalendarProvider, ProviderPatch } from '../../context/Provider.js';
import { atLocalTime } from '../../time/formatTime.js';

/**
 * Google Calendar provider skeleton.
 *
 * Satisfies the full Provider / CalendarProvider contract. Data is currently
 * fixture-backed so the rest of the runtime can be wired today.
 *
 * Future OAuth / API plug-in points (do not implement in this sprint):
 * - onConnect — validate / refresh OAuth access token
 * - readPatch — replace fixtures with Calendar API list calls
 * - onDisconnect — drop in-memory session (tokens stay server-side later)
 *
 * Widgets never import this class — they consume aggregated WorkspaceContext only.
 */
export class GoogleCalendarProvider extends BaseProvider implements CalendarProvider {
  private events: CalendarEvent[] | null = null;
  private cleared = false;

  constructor() {
    super({
      id: 'google.calendar',
      name: 'Google Calendar',
      type: 'google',
      mode: 'real',
      capabilities: ['calendar'],
      version: '0.1.0',
      icon: 'G',
      pollIntervalMs: 60_000,
    });
  }

  /**
   * Future: exchange refresh token / open Google session.
   * Today: no network — session is considered ready after BaseProvider.connect().
   */
  protected override async onConnect(): Promise<void> {
    // OAuth hook: await googleAuth.getValidAccessToken()
  }

  /**
   * Future: clear ephemeral Google client state.
   * Today: no-op beyond BaseProvider connection state.
   */
  protected override async onDisconnect(): Promise<void> {
    // OAuth hook: clear in-memory access token / gapi client
  }

  getUpcomingEvents(now: Date): CalendarEvent[] {
    if (this.cleared) {
      return [];
    }

    if (this.events) {
      return this.events.map((event) => ({ ...event }));
    }

    return this.fixtureEvents(now);
  }

  /** Replace upcoming events (diagnostics / tests only). */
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

  /** Inject a meeting starting in ~10 minutes (Dev Console). */
  simulateUpcomingMeeting(now: Date = new Date()): void {
    const starts = new Date(now.getTime() + 10 * 60_000);
    const ends = new Date(starts.getTime() + 30 * 60_000);

    this.setEvents([
      {
        id: 'google-event-simulated',
        title: 'Simulated Standup',
        startsAt: starts.toISOString(),
        endsAt: ends.toISOString(),
        location: 'Google Meet',
      },
    ]);
  }

  /**
   * Pull calendar contribution.
   * Future: call Google Calendar API `events.list` with the connected account.
   */
  protected readPatch(now: Date): ProviderPatch {
    // API hook: const events = await calendar.events.list({ calendarId: 'primary', ... })
    return { upcomingEvents: this.getUpcomingEvents(now) };
  }

  /**
   * Fixture data shaped like future Google Calendar responses
   * (mapped into provider-agnostic CalendarEvent).
   */
  private fixtureEvents(now: Date): CalendarEvent[] {
    return [
      {
        id: 'google-event-design',
        title: 'Design Review',
        startsAt: atLocalTime(now, 9, 30),
        endsAt: atLocalTime(now, 10, 30),
        location: 'Main room',
      },
      {
        id: 'google-event-client',
        title: 'Client Meeting',
        startsAt: atLocalTime(now, 11, 0),
        endsAt: atLocalTime(now, 12, 0),
        location: 'Google Meet',
      },
    ];
  }
}

export const googleCalendarProvider = new GoogleCalendarProvider();
