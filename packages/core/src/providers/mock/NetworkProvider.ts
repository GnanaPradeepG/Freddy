import type { InternetStatus } from '@jarvis/shared';

import { BaseProvider } from '../../context/BaseProvider.js';
import type { NetworkProvider, ProviderPatch } from '../../context/Provider.js';

/** Mock network status — no real connectivity probe. */
export class MockNetworkProvider extends BaseProvider implements NetworkProvider {
  private internetStatus: InternetStatus = 'online';

  constructor() {
    super({
      id: 'mock.network',
      name: 'Network Provider',
      type: 'mock',
      mode: 'mock',
      capabilities: ['network'],
      version: '0.1.0',
      icon: 'N',
      pollIntervalMs: 30_000,
    });
  }

  getInternetStatus(_now: Date): InternetStatus {
    return this.internetStatus;
  }

  /** Force network status (diagnostics only). */
  setInternetStatus(status: InternetStatus): void {
    this.internetStatus = status;
  }

  /** Convenience: flip to offline. */
  simulateOffline(): void {
    this.internetStatus = 'offline';
  }

  /** Restore online. */
  simulateOnline(): void {
    this.internetStatus = 'online';
  }

  protected readPatch(now: Date): ProviderPatch {
    return { internetStatus: this.getInternetStatus(now) };
  }
}

export const mockNetworkProvider = new MockNetworkProvider();
