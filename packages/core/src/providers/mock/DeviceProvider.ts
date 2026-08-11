import type { DeviceInfo, ListeningState } from '@jarvis/shared';

import { BaseProvider } from '../../context/BaseProvider.js';
import type { DeviceProvider, ProviderPatch } from '../../context/Provider.js';
import {
  formatCompactDate,
  formatCurrentDate,
  formatCurrentTime,
  type FormatTimeOptions,
} from '../../time/formatTime.js';

export interface MockDeviceProviderOptions extends FormatTimeOptions {
  /** Static listening override (UI layer may simulate otherwise). */
  listeningState?: ListeningState;
  batteryPercent?: number;
  memoryUsagePercent?: number;
  cpuLoadPercent?: number;
}

/** Mock device vitals + clock — no sensors or voice stack. */
export class MockDeviceProvider extends BaseProvider implements DeviceProvider {
  private readonly locale: string | undefined;
  private readonly format24h: boolean;
  private readonly showSeconds: boolean;
  private listeningState: ListeningState;
  private readonly batteryPercent: number;
  private readonly memoryUsagePercent: number;
  private readonly cpuLoadPercent: number;

  constructor(options: MockDeviceProviderOptions = {}) {
    super({
      id: 'mock.device',
      name: 'Device Mock Provider',
      type: 'mock',
      mode: 'mock',
      capabilities: ['device'],
      version: '0.1.0',
      icon: 'D',
      pollIntervalMs: 15_000,
    });

    this.locale = options.locale;
    this.format24h = options.format24h ?? false;
    this.showSeconds = options.showSeconds ?? false;
    this.listeningState = options.listeningState ?? 'idle';
    this.batteryPercent = options.batteryPercent ?? 96;
    this.memoryUsagePercent = options.memoryUsagePercent ?? 42;
    this.cpuLoadPercent = options.cpuLoadPercent ?? 18;
  }

  setListeningState(state: ListeningState): void {
    this.listeningState = state;
  }

  getListeningState(): ListeningState {
    return this.listeningState;
  }

  /** Cycle idle → listening → processing → idle. */
  toggleListeningState(): ListeningState {
    const order: ListeningState[] = ['idle', 'listening', 'processing'];
    const index = order.indexOf(this.listeningState);
    this.listeningState = order[(index + 1) % order.length] ?? 'idle';
    return this.listeningState;
  }

  getDeviceSnapshot(_now: Date): DeviceInfo {
    return {
      health: 'healthy',
      batteryPercent: this.batteryPercent,
      memoryUsagePercent: this.memoryUsagePercent,
      cpuLoadPercent: this.cpuLoadPercent,
    };
  }

  protected readPatch(now: Date): ProviderPatch {
    const timeOptions = {
      format24h: this.format24h,
      showSeconds: this.showSeconds,
      ...(this.locale !== undefined ? { locale: this.locale } : {}),
    };

    return {
      currentTime: formatCurrentTime(now, timeOptions),
      currentDate: formatCurrentDate(now, this.locale),
      compactDate: formatCompactDate(now, this.locale),
      device: this.getDeviceSnapshot(now),
      listeningState: this.listeningState,
    };
  }
}

export const mockDeviceProvider = new MockDeviceProvider();
