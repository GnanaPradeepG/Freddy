import type { InternetStatus } from '@jarvis/shared';

import type { NetworkProvider, ProviderPatch } from '../../context/Provider.js';

/** Mock network status — no real connectivity probe. */
export class MockNetworkProvider implements NetworkProvider {
  readonly id = 'mock.network';
  readonly name = 'Network Provider';
  readonly mode = 'mock' as const;
  readonly pollIntervalMs = 30_000;

  private status: InternetStatus = 'online';

  getInternetStatus(_now: Date): InternetStatus {
    return this.status;
  }

  /** Force network status (diagnostics only). */
  setInternetStatus(status: InternetStatus): void {
    this.status = status;
  }

  /** Convenience: flip to offline. */
  simulateOffline(): void {
    this.status = 'offline';
  }

  /** Restore online. */
  simulateOnline(): void {
    this.status = 'online';
  }

  fetch(now: Date): ProviderPatch {
    return { internetStatus: this.getInternetStatus(now) };
  }
}

export const mockNetworkProvider = new MockNetworkProvider();
