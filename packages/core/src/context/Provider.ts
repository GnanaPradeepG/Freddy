import type {
  CalendarEvent,
  DeviceInfo,
  InternetStatus,
  ListeningState,
  Reminder,
  WeatherSnapshot,
} from '@jarvis/shared';

/**
 * Partial contribution a provider may emit.
 * Fields are provider-agnostic — never Google/Outlook/etc. shapes.
 */
export interface ProviderPatch {
  currentTime?: string;
  currentDate?: string;
  weather?: WeatherSnapshot;
  internetStatus?: InternetStatus;
  device?: DeviceInfo;
  upcomingEvents?: CalendarEvent[];
  reminders?: Reminder[];
  listeningState?: ListeningState;
}

/**
 * Base provider contract.
 *
 * Supports:
 * - **Pull** via `fetch` (polling / on-demand refresh)
 * - **Push** via optional `subscribe` (WebSockets, sensors, later)
 *
 * UI never imports providers — only ContextAggregator does.
 */
export interface ContextProvider {
  /** Stable provider id, e.g. "mock.calendar", "google.calendar". */
  readonly id: string;

  /**
   * Suggested poll interval in ms.
   * `0` / omitted = on-demand or push-only (aggregator still may refresh on tick).
   */
  readonly pollIntervalMs?: number;

  /** Pull a snapshot contribution for the given instant. */
  fetch(now: Date): ProviderPatch | Promise<ProviderPatch>;

  /**
   * Optional push channel. Return an unsubscribe function.
   * Future WebSocket / event-driven providers implement this.
   */
  subscribe?(listener: (patch: ProviderPatch) => void): () => void;

  /** Optional lifecycle when the aggregator starts. */
  start?(): void | Promise<void>;

  /** Optional lifecycle when the aggregator stops. */
  stop?(): void | Promise<void>;
}

/** Named specialty providers — convenience for typed mock/real adapters. */
export interface CalendarProvider extends ContextProvider {
  getUpcomingEvents(now: Date): CalendarEvent[] | Promise<CalendarEvent[]>;
}

export interface ReminderProvider extends ContextProvider {
  getReminders(now: Date): Reminder[] | Promise<Reminder[]>;
}

export interface WeatherProvider extends ContextProvider {
  getWeather(now: Date): WeatherSnapshot | Promise<WeatherSnapshot>;
}

export interface NetworkProvider extends ContextProvider {
  getInternetStatus(now: Date): InternetStatus | Promise<InternetStatus>;
}

export interface DeviceProvider extends ContextProvider {
  getDeviceSnapshot(now: Date): DeviceInfo | Promise<DeviceInfo>;
}
