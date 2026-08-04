import type { ListeningState, WorkspaceContext } from '@jarvis/shared';

import type { ContextProviders } from './providers/types.js';

export interface AggregateOptions {
  /** Override the clock instant (tests / seeded demos). */
  now?: Date;
  /** Override device listening when the UI simulates presence. */
  listeningState?: ListeningState;
}

/**
 * Merges all context providers into a single WorkspaceContext.
 * This is the only aggregation point — widgets never call providers.
 */
export class ContextAggregator {
  constructor(private readonly providers: ContextProviders) {}

  async aggregate(options: AggregateOptions = {}): Promise<WorkspaceContext> {
    const now = options.now ?? new Date();

    const [upcomingEvents, reminders, weather, internetStatus, device] = await Promise.all([
      Promise.resolve(this.providers.calendar.getUpcomingEvents(now)),
      Promise.resolve(this.providers.reminders.getReminders(now)),
      Promise.resolve(this.providers.weather.getWeather(now)),
      Promise.resolve(this.providers.network.getInternetStatus(now)),
      Promise.resolve(this.providers.device.getDeviceSnapshot(now)),
    ]);

    return {
      now,
      currentTime: device.currentTime,
      currentDate: device.currentDate,
      weather,
      upcomingEvents,
      reminders,
      internetStatus,
      listeningState: options.listeningState ?? device.listeningState,
    };
  }
}

/** Convenience factory using the given provider bundle. */
export function createContextAggregator(providers: ContextProviders): ContextAggregator {
  return new ContextAggregator(providers);
}
