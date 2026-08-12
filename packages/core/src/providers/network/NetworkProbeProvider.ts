import type { InternetStatus } from '@jarvis/shared';

import { BaseProvider } from '../../context/BaseProvider.js';
import type { NetworkProvider, ProviderPatch } from '../../context/Provider.js';

const PROBE_URL = 'https://api.open-meteo.com/v1/forecast?latitude=0&longitude=0&current=temperature_2m';

/** Measure real network latency with a lightweight CORS-friendly probe. */
export class NetworkProbeProvider extends BaseProvider implements NetworkProvider {
  private internetStatus: InternetStatus = 'online';
  private latencyMs = 0;

  constructor() {
    super({
      id: 'network.probe',
      name: 'Network Probe',
      type: 'custom',
      mode: 'real',
      capabilities: ['network'],
      version: '0.1.0',
      icon: 'N',
      pollIntervalMs: 60_000,
    });
  }

  getInternetStatus(_now: Date): InternetStatus {
    return this.internetStatus;
  }

  protected async readPatch(_now: Date): Promise<ProviderPatch> {
    const started =
      typeof performance !== 'undefined' && typeof performance.now === 'function'
        ? performance.now()
        : Date.now();

    try {
      const response = await fetch(PROBE_URL, {
        method: 'GET',
        signal: AbortSignal.timeout(8_000),
      });

      const elapsed = Math.max(
        1,
        Math.round(
          (typeof performance !== 'undefined' && typeof performance.now === 'function'
            ? performance.now()
            : Date.now()) - started,
        ),
      );

      if (!response.ok) {
        this.internetStatus = 'limited';
        return {
          internetStatus: this.internetStatus,
          connectivity: { status: this.internetStatus, latencyMs: elapsed },
        };
      }

      this.internetStatus = 'online';
      this.latencyMs = elapsed;

      return {
        internetStatus: this.internetStatus,
        connectivity: { status: this.internetStatus, latencyMs: this.latencyMs },
      };
    } catch {
      this.internetStatus = 'offline';

      return {
        internetStatus: this.internetStatus,
        connectivity: { status: this.internetStatus },
      };
    }
  }
}

export const networkProbeProvider = new NetworkProbeProvider();
