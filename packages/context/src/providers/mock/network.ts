import type { InternetStatus } from '@jarvis/shared';

import type { NetworkProvider } from '../types.js';

/** Mock network status — no real connectivity probe. */
export class MockNetworkProvider implements NetworkProvider {
  getInternetStatus(_now: Date): InternetStatus {
    return 'online';
  }
}

export const mockNetworkProvider = new MockNetworkProvider();
