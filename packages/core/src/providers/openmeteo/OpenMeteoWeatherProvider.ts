import type { WeatherSnapshot } from '@jarvis/shared';

import { BaseProvider } from '../../context/BaseProvider.js';
import type { ProviderPatch, WeatherProvider } from '../../context/Provider.js';

import { formatGeoLabel, resolveGeoLocation, type GeoLocation } from './geo.js';
import { weatherCodeLabel } from './weatherCodes.js';

const FALLBACK_WEATHER: WeatherSnapshot = {
  temperature: '24°',
  condition: 'Partly Cloudy',
  location: 'Local',
};

interface OpenMeteoCurrentResponse {
  current?: {
    temperature_2m?: number;
    relative_humidity_2m?: number;
    weather_code?: number;
  };
}

/** Live outdoor weather via Open-Meteo (no API key). */
export class OpenMeteoWeatherProvider extends BaseProvider implements WeatherProvider {
  private weather: WeatherSnapshot = { ...FALLBACK_WEATHER };
  private geo: GeoLocation | null = null;
  private humidityPercent: number | null = null;
  private lastFetchedAt = 0;

  constructor() {
    super({
      id: 'openmeteo.weather',
      name: 'Open-Meteo Weather',
      type: 'weather',
      mode: 'real',
      capabilities: ['weather'],
      version: '0.1.0',
      icon: 'W',
      pollIntervalMs: 300_000,
    });
  }

  getWeather(_now: Date): WeatherSnapshot {
    return { ...this.weather };
  }

  /** Latest relative humidity from the weather API (for room fallback). */
  getHumidityPercent(): number | null {
    return this.humidityPercent;
  }

  getGeoLocation(): GeoLocation | null {
    return this.geo ? { ...this.geo } : null;
  }

  protected override async onInitialize(): Promise<void> {
    this.geo = await resolveGeoLocation();
    await this.fetchWeather(new Date());
  }

  protected async readPatch(now: Date): Promise<ProviderPatch> {
    if (now.getTime() - this.lastFetchedAt >= (this.pollIntervalMs ?? 300_000)) {
      await this.fetchWeather(now);
    }

    return { weather: this.getWeather(now) };
  }

  private async fetchWeather(now: Date): Promise<void> {
    if (!this.geo) {
      this.geo = await resolveGeoLocation();
    }

    const geo = this.geo ?? (await resolveGeoLocation());
    this.geo = geo;

    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.searchParams.set('latitude', String(geo.latitude));
    url.searchParams.set('longitude', String(geo.longitude));
    url.searchParams.set('current', 'temperature_2m,relative_humidity_2m,weather_code');
    url.searchParams.set('timezone', 'auto');

    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
      if (!response.ok) {
        return;
      }

      const data = (await response.json()) as OpenMeteoCurrentResponse;
      const temp = data.current?.temperature_2m;
      const code = data.current?.weather_code;
      const humidity = data.current?.relative_humidity_2m;

      if (typeof temp !== 'number' || typeof code !== 'number') {
        return;
      }

      this.weather = {
        temperature: `${Math.round(temp)}°`,
        condition: weatherCodeLabel(code),
        location: formatGeoLabel(geo),
      };

      if (typeof humidity === 'number') {
        this.humidityPercent = Math.round(humidity);
      }

      this.lastFetchedAt = now.getTime();
    } catch {
      // Keep last good snapshot — BaseProvider marks health on thrown errors only.
    }
  }
}

export const openMeteoWeatherProvider = new OpenMeteoWeatherProvider();
