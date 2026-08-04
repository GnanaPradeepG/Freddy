import type { WeatherSnapshot } from '@jarvis/shared';

import type { ProviderPatch, WeatherProvider } from '../../context/Provider.js';

/** Mock weather — no external API. */
export class MockWeatherProvider implements WeatherProvider {
  readonly id = 'mock.weather';
  readonly pollIntervalMs = 300_000;

  getWeather(_now: Date): WeatherSnapshot {
    return {
      temperature: '22°',
      condition: 'Cloudy',
      location: 'Local',
    };
  }

  fetch(now: Date): ProviderPatch {
    return { weather: this.getWeather(now) };
  }
}

export const mockWeatherProvider = new MockWeatherProvider();
