import type { ListeningState, PeriodOfDay } from '@jarvis/shared';

import type { ContextAggregator } from '../../context/ContextAggregator.js';
import { GoogleCalendarProvider } from '../google/GoogleCalendarProvider.js';

import { MockCalendarProvider } from './CalendarProvider.js';
import { MockDeviceProvider } from './DeviceProvider.js';
import { MockNetworkProvider } from './NetworkProvider.js';
import { MockReminderProvider } from './ReminderProvider.js';
import { MockWeatherProvider } from './WeatherProvider.js';

const PERIOD_CYCLE: PeriodOfDay[] = ['morning', 'afternoon', 'evening', 'night'];

/** Representative local hours for each ambient period. */
const PERIOD_HOURS: Record<PeriodOfDay, number> = {
  morning: 8,
  afternoon: 14,
  evening: 19,
  night: 23,
};

type CalendarFixtureProvider = MockCalendarProvider | GoogleCalendarProvider;

/**
 * Development-only controls that mutate mock / fixture-backed providers + aggregator clock.
 * Production adapters without fixture APIs are ignored — actions no-op when absent.
 */
export class MockDebugController {
  private readonly aggregator: ContextAggregator;

  constructor(aggregator: ContextAggregator) {
    this.aggregator = aggregator;
  }

  async refreshContext(listeningState?: ListeningState): Promise<void> {
    await this.aggregator.refresh(
      listeningState !== undefined ? { listeningState } : {},
    );
  }

  async toggleListeningState(): Promise<ListeningState | null> {
    const device = this.device();
    if (!device) {
      return null;
    }

    const next = device.toggleListeningState();
    await this.aggregator.refresh({ listeningState: next });
    return next;
  }

  async setListeningState(state: ListeningState): Promise<void> {
    this.device()?.setListeningState(state);
    await this.aggregator.refresh({ listeningState: state });
  }

  async cyclePeriodOfDay(): Promise<PeriodOfDay> {
    const current = this.aggregator.getContext().periodOfDay;
    const index = PERIOD_CYCLE.indexOf(current);
    const next = PERIOD_CYCLE[(index + 1) % PERIOD_CYCLE.length] ?? 'morning';
    return this.setPeriodOfDay(next);
  }

  async setPeriodOfDay(period: PeriodOfDay): Promise<PeriodOfDay> {
    const base = this.aggregator.getClockOverride() ?? this.aggregator.getContext().now;
    const next = new Date(base);
    next.setHours(PERIOD_HOURS[period], 0, 0, 0);
    this.aggregator.setClockOverride(next);
    await this.aggregator.refresh({ now: next });
    return period;
  }

  async clearClockOverride(): Promise<void> {
    this.aggregator.setClockOverride(null);
    await this.aggregator.refresh();
  }

  async simulateOffline(): Promise<void> {
    this.network()?.simulateOffline();
    await this.aggregator.refresh();
  }

  async simulateOnline(): Promise<void> {
    this.network()?.simulateOnline();
    await this.aggregator.refresh();
  }

  async simulateUpcomingMeeting(): Promise<void> {
    const now = this.aggregator.getClockOverride() ?? this.aggregator.getContext().now;
    this.calendar()?.simulateUpcomingMeeting(now);
    await this.aggregator.refresh();
  }

  async clearEvents(): Promise<void> {
    this.calendar()?.clearEvents();
    await this.aggregator.refresh();
  }

  async resetEvents(): Promise<void> {
    this.calendar()?.resetEvents();
    await this.aggregator.refresh();
  }

  async randomizeWeather(): Promise<void> {
    this.weather()?.randomizeWeather();
    await this.aggregator.refresh();
  }

  async clearReminders(): Promise<void> {
    this.reminders()?.clearReminders();
    await this.aggregator.refresh();
  }

  private calendar(): CalendarFixtureProvider | undefined {
    return (
      this.find(MockCalendarProvider) ?? this.find(GoogleCalendarProvider)
    );
  }

  private weather(): MockWeatherProvider | undefined {
    return this.find(MockWeatherProvider);
  }

  private network(): MockNetworkProvider | undefined {
    return this.find(MockNetworkProvider);
  }

  private device(): MockDeviceProvider | undefined {
    return this.find(MockDeviceProvider);
  }

  private reminders(): MockReminderProvider | undefined {
    return this.find(MockReminderProvider);
  }

  private find<T>(Ctor: abstract new (...args: never[]) => T): T | undefined {
    for (const provider of this.aggregator.getProviders()) {
      if (provider instanceof Ctor) {
        return provider;
      }
    }

    return undefined;
  }
}

/** Create a debug controller bound to an aggregator's fixture-backed providers. */
export function createMockDebugController(
  aggregator: ContextAggregator,
): MockDebugController {
  return new MockDebugController(aggregator);
}
