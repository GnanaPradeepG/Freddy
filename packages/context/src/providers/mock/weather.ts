import type { WeatherSnapshot } from '@jarvis/shared';

import type { WeatherProvider } from '../types.js';

/** Mock weather — no external API. */
export class MockWeatherProvider implements WeatherProvider {
  getWeather(_now: Date): WeatherSnapshot {
    return {
      temperature: '22°',
      condition: 'Clear',
      location: 'Local',
    };
  }
}

export const mockWeatherProvider = new MockWeatherProvider();
