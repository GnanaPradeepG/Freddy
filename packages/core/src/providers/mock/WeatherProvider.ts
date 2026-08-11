import type { WeatherSnapshot } from '@jarvis/shared';

import { BaseProvider } from '../../context/BaseProvider.js';
import type { ProviderPatch, WeatherProvider } from '../../context/Provider.js';

const WEATHER_FIXTURES: WeatherSnapshot[] = [
  { temperature: '24°', condition: 'Partly Cloudy', location: 'Outdoor' },
  { temperature: '18°', condition: 'Rain', location: 'Local' },
  { temperature: '27°', condition: 'Sunny', location: 'Local' },
  { temperature: '14°', condition: 'Windy', location: 'Local' },
  { temperature: '9°', condition: 'Fog', location: 'Local' },
  { temperature: '31°', condition: 'Clear', location: 'Local' },
];

/** Mock weather — no external API. */
export class MockWeatherProvider extends BaseProvider implements WeatherProvider {
  private weather: WeatherSnapshot = { ...WEATHER_FIXTURES[0]! };
  private fixtureIndex = 0;

  constructor() {
    super({
      id: 'mock.weather',
      name: 'Weather Mock Provider',
      type: 'mock',
      mode: 'mock',
      capabilities: ['weather'],
      version: '0.1.0',
      icon: 'W',
      pollIntervalMs: 300_000,
    });
  }

  getWeather(_now: Date): WeatherSnapshot {
    return { ...this.weather };
  }

  /** Replace the weather snapshot (diagnostics only). */
  setWeather(weather: WeatherSnapshot): void {
    this.weather = { ...weather };
  }

  /** Cycle through fixture weather conditions. */
  randomizeWeather(): WeatherSnapshot {
    this.fixtureIndex = (this.fixtureIndex + 1) % WEATHER_FIXTURES.length;
    this.weather = { ...WEATHER_FIXTURES[this.fixtureIndex]! };
    return this.getWeather(new Date());
  }

  /** Restore the default cloudy fixture. */
  resetWeather(): void {
    this.fixtureIndex = 0;
    this.weather = { ...WEATHER_FIXTURES[0]! };
  }

  protected readPatch(now: Date): ProviderPatch {
    return { weather: this.getWeather(now) };
  }
}

export const mockWeatherProvider = new MockWeatherProvider();
