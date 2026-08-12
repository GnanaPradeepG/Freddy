import type { RotatingInfoItem } from '@jarvis/shared';

import { BaseProvider } from '../../context/BaseProvider.js';
import type { ProviderPatch } from '../../context/Provider.js';

import { formatGeoLabel, resolveGeoLocation, type GeoLocation } from '../openmeteo/geo.js';
import { weatherCodeLabel } from '../openmeteo/weatherCodes.js';

interface ExchangeRateResponse {
  result?: string;
  rates?: Record<string, number>;
}

interface HackerNewsItem {
  title?: string;
  url?: string;
}

interface OpenMeteoDailyResponse {
  daily?: {
    weather_code?: number[];
    precipitation_probability_max?: number[];
  };
}

const FALLBACK_ROTATING: RotatingInfoItem[] = [
  {
    id: 'live-fallback-weather',
    category: 'weather',
    headline: 'Live weather feed unavailable.',
  },
  {
    id: 'live-fallback-news',
    category: 'news',
    headline: 'Connect to the internet for live headlines.',
  },
];

/** Aggregate live headlines from public APIs (no API keys). */
export class LiveFeedProvider extends BaseProvider {
  private rotatingInfo: RotatingInfoItem[] = [...FALLBACK_ROTATING];
  private smartSuggestion = 'Checking live context…';
  private geo: GeoLocation | null = null;
  private roomTemperature = '24°C';
  private roomHumidity = '58% humidity';

  constructor() {
    super({
      id: 'live.feed',
      name: 'Live Feed',
      type: 'custom',
      mode: 'real',
      capabilities: ['sensors'],
      version: '0.1.0',
      icon: 'L',
      pollIntervalMs: 180_000,
    });
  }

  protected override async onInitialize(): Promise<void> {
    this.geo = await resolveGeoLocation();
    await this.refreshFeeds(new Date());
  }

  protected async readPatch(now: Date): Promise<ProviderPatch> {
    await this.refreshFeeds(now);

    return {
      rotatingInfo: this.rotatingInfo.map((item) => ({ ...item })),
      smartSuggestion: this.smartSuggestion,
      room: this.buildRoomEnvironment(),
    };
  }

  private buildRoomEnvironment() {
    return {
      temperature: this.roomTemperature,
      humidity: this.roomHumidity,
    };
  }

  private async refreshFeeds(now: Date): Promise<void> {
    if (!this.geo) {
      this.geo = await resolveGeoLocation();
    }

    const geo = this.geo ?? (await resolveGeoLocation());
    this.geo = geo;

    const [forecastHeadline, exchangeHeadline, newsHeadline, geoLabel] = await Promise.all([
      this.fetchForecastHeadline(geo),
      this.fetchExchangeHeadline(),
      this.fetchNewsHeadline(),
      Promise.resolve(formatGeoLabel(geo)),
    ]);

    const items: RotatingInfoItem[] = [];

    if (forecastHeadline) {
      items.push({
        id: 'live-forecast',
        category: 'weather',
        headline: forecastHeadline.headline,
        ...(forecastHeadline.detail ? { detail: forecastHeadline.detail } : {}),
      });
    }

    if (exchangeHeadline) {
      items.push({
        id: 'live-finance',
        category: 'finance',
        headline: exchangeHeadline,
      });
    }

    if (newsHeadline) {
      items.push({
        id: 'live-news',
        category: 'news',
        headline: newsHeadline,
      });
    }

    items.push({
      id: 'live-location',
      category: 'briefing',
      headline: `You are near ${geoLabel}.`,
    });

    if (forecastHeadline?.detail) {
      items.push({
        id: 'live-feels',
        category: 'weather',
        headline: 'Outdoor conditions',
        detail: forecastHeadline.detail,
      });
    }

    if (forecastHeadline?.humidity) {
      items.push({
        id: 'live-humidity',
        category: 'weather',
        headline: `Humidity ${forecastHeadline.humidity}%`,
        detail: `${forecastHeadline.humidity}%`,
      });
    }

    if (items.length > 0) {
      this.rotatingInfo = items;
      this.smartSuggestion =
        forecastHeadline?.suggestion ??
        `Live update from ${geoLabel} · ${now.toLocaleTimeString(undefined, {
          hour: 'numeric',
          minute: '2-digit',
        })}`;
    }
  }

  private async fetchForecastHeadline(
    geo: GeoLocation,
  ): Promise<{ headline: string; detail?: string; humidity?: number; suggestion?: string } | null> {
    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.searchParams.set('latitude', String(geo.latitude));
    url.searchParams.set('longitude', String(geo.longitude));
    url.searchParams.set('current', 'temperature_2m,relative_humidity_2m,weather_code,apparent_temperature');
    url.searchParams.set('daily', 'weather_code,precipitation_probability_max');
    url.searchParams.set('forecast_days', '1');
    url.searchParams.set('timezone', 'auto');

    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
      if (!response.ok) {
        return null;
      }

      const data = (await response.json()) as OpenMeteoDailyResponse & {
        current?: {
          temperature_2m?: number;
          apparent_temperature?: number;
          relative_humidity_2m?: number;
          weather_code?: number;
        };
      };

      const temp = data.current?.temperature_2m;
      const feels = data.current?.apparent_temperature;
      const code = data.current?.weather_code;
      const humidity = data.current?.relative_humidity_2m;
      const rainChance = data.daily?.precipitation_probability_max?.[0];

      if (typeof temp !== 'number' || typeof code !== 'number') {
        return null;
      }

      const condition = weatherCodeLabel(code);
      const rainHint =
        typeof rainChance === 'number' && rainChance >= 40
          ? ` · ${rainChance}% chance of rain today`
          : '';

      if (typeof humidity === 'number') {
        this.roomHumidity = `${Math.round(humidity)}% humidity`;
      }

      this.roomTemperature = `${Math.round(temp)}°C`;

      return {
        headline: `${Math.round(temp)}° and ${condition.toLowerCase()}${rainHint}.`,
        detail:
          typeof feels === 'number'
            ? `${Math.round(feels)}°C feels-like`
            : `${Math.round(temp)}°C outdoors`,
        ...(typeof humidity === 'number' ? { humidity: Math.round(humidity) } : {}),
        suggestion:
          typeof rainChance === 'number' && rainChance >= 50
            ? `Rain likely today (${rainChance}%) — take an umbrella.`
            : `${condition} outside · ${Math.round(temp)}°C right now.`,
      };
    } catch {
      return null;
    }
  }

  private async fetchExchangeHeadline(): Promise<string | null> {
    try {
      const response = await fetch('https://open.er-api.com/v6/latest/USD', {
        signal: AbortSignal.timeout(8_000),
      });

      if (!response.ok) {
        return null;
      }

      const data = (await response.json()) as ExchangeRateResponse;
      const inr = data.rates?.INR;
      const eur = data.rates?.EUR;

      if (typeof inr !== 'number') {
        return null;
      }

      const eurPart = typeof eur === 'number' ? ` · EUR ${eur.toFixed(4)}` : '';

      return `USD/INR ${inr.toFixed(2)}${eurPart}`;
    } catch {
      return null;
    }
  }

  private async fetchNewsHeadline(): Promise<string | null> {
    try {
      const listResponse = await fetch(
        'https://hacker-news.firebaseio.com/v0/topstories.json',
        { signal: AbortSignal.timeout(8_000) },
      );

      if (!listResponse.ok) {
        return null;
      }

      const ids = (await listResponse.json()) as number[];
      const topId = ids[0];

      if (typeof topId !== 'number') {
        return null;
      }

      const itemResponse = await fetch(
        `https://hacker-news.firebaseio.com/v0/item/${topId}.json`,
        { signal: AbortSignal.timeout(8_000) },
      );

      if (!itemResponse.ok) {
        return null;
      }

      const item = (await itemResponse.json()) as HackerNewsItem;

      if (!item.title) {
        return null;
      }

      return item.title.length > 90 ? `${item.title.slice(0, 87)}…` : item.title;
    } catch {
      return null;
    }
  }
}

export const liveFeedProvider = new LiveFeedProvider();
