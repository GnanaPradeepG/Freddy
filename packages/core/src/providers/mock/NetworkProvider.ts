import type { InternetStatus } from '@jarvis/shared';

import type { NetworkProvider, ProviderPatch } from '../../context/Provider.js';

/** Mock network status — no real connectivity probe. */
export class MockNetworkProvider implements NetworkProvider {
  readonly id = 'mock.network';
  readonly pollIntervalMs = 30_000;

  getInternetStatus(_now: Date): InternetStatus {
    return 'online';
  }

  fetch(now: Date): ProviderPatch {
    return { internetStatus: this.getInternetStatus(now) };
  }
}

export const mockNetworkProvider = new MockNetworkProvider();
