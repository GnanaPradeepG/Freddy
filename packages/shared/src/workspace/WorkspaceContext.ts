/**
 * Unified runtime context for the workspace UI.
 * Produced by the Context Layer — widgets consume this, never raw providers.
 */

/** Assistant listening presence (no voice integration required). */
export type ListeningState = 'idle' | 'listening' | 'processing';

/** Network connectivity as shown in ambient status. */
export type InternetStatus = 'online' | 'offline' | 'limited';

export interface WeatherSnapshot {
  /** Short label for status surfaces, e.g. "22°". */
  temperature: string;
  /** Optional human-readable condition, e.g. "Clear". */
  condition: string;
  /** Optional location label. */
  location?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  startsAt: string;
  endsAt?: string;
  location?: string;
}

export interface Reminder {
  id: string;
  title: string;
  dueAt?: string;
  priority: 'low' | 'normal' | 'high';
}

/**
 * Aggregated snapshot of everything widgets may display.
 * Source of each field is opaque to consumers — only the Context Layer knows.
 */
export interface WorkspaceContext {
  /** Canonical instant used to derive time-sensitive fields. */
  now: Date;
  /** Display-ready clock time. */
  currentTime: string;
  /** Display-ready calendar date. */
  currentDate: string;
  weather: WeatherSnapshot;
  upcomingEvents: CalendarEvent[];
  reminders: Reminder[];
  internetStatus: InternetStatus;
  listeningState: ListeningState;
}
