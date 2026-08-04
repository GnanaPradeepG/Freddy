import type {
  CalendarEvent,
  InternetStatus,
  ListeningState,
  Reminder,
  WeatherSnapshot,
} from '@jarvis/shared';

/**
 * Provider contracts — mock today, real integrations later.
 * Only the Context Layer imports these; widgets never do.
 */

export interface CalendarProvider {
  getUpcomingEvents(now: Date): CalendarEvent[] | Promise<CalendarEvent[]>;
}

export interface RemindersProvider {
  getReminders(now: Date): Reminder[] | Promise<Reminder[]>;
}

export interface WeatherProvider {
  getWeather(now: Date): WeatherSnapshot | Promise<WeatherSnapshot>;
}

export interface NetworkProvider {
  getInternetStatus(now: Date): InternetStatus | Promise<InternetStatus>;
}

export interface DeviceSnapshot {
  currentTime: string;
  currentDate: string;
  listeningState: ListeningState;
}

export interface DeviceProvider {
  getDeviceSnapshot(now: Date): DeviceSnapshot | Promise<DeviceSnapshot>;
}

/** Bundle of providers consumed by ContextAggregator. */
export interface ContextProviders {
  calendar: CalendarProvider;
  reminders: RemindersProvider;
  weather: WeatherProvider;
  network: NetworkProvider;
  device: DeviceProvider;
}
