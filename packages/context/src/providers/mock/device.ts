import type { ListeningState } from '@jarvis/shared';

import type { DeviceProvider, DeviceSnapshot } from '../types.js';

export interface MockDeviceProviderOptions {
  /** Locale for clock/date formatting. */
  locale?: string;
  /** Use 24-hour clock. */
  format24h?: boolean;
  /** Include seconds in currentTime. */
  showSeconds?: boolean;
  /** Static listening override (React layer may simulate otherwise). */
  listeningState?: ListeningState;
}

function formatCurrentTime(
  now: Date,
  format24h: boolean,
  showSeconds: boolean,
  locale?: string,
): string {
  return now.toLocaleTimeString(locale, {
    hour: 'numeric',
    minute: '2-digit',
    second: showSeconds ? '2-digit' : undefined,
    hour12: !format24h,
  });
}

function formatCurrentDate(now: Date, locale?: string): string {
  return now.toLocaleDateString(locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

/** Mock device clock + listening presence — no sensors or voice stack. */
export class MockDeviceProvider implements DeviceProvider {
  private readonly locale: string | undefined;
  private readonly format24h: boolean;
  private readonly showSeconds: boolean;
  private listeningState: ListeningState;

  constructor(options: MockDeviceProviderOptions = {}) {
    this.locale = options.locale;
    this.format24h = options.format24h ?? false;
    this.showSeconds = options.showSeconds ?? false;
    this.listeningState = options.listeningState ?? 'idle';
  }

  setListeningState(state: ListeningState): void {
    this.listeningState = state;
  }

  getDeviceSnapshot(now: Date): DeviceSnapshot {
    return {
      currentTime: formatCurrentTime(now, this.format24h, this.showSeconds, this.locale),
      currentDate: formatCurrentDate(now, this.locale),
      listeningState: this.listeningState,
    };
  }
}

export const mockDeviceProvider = new MockDeviceProvider();
