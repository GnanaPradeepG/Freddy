export interface GeoLocation {
  latitude: number;
  longitude: number;
  city?: string;
  region?: string;
  country?: string;
}

const DEFAULT_GEO: GeoLocation = {
  latitude: 12.9716,
  longitude: 77.5946,
  city: 'Bengaluru',
  region: 'Karnataka',
  country: 'IN',
};

/** Resolve approximate coordinates from the client IP (browser-safe CORS). */
export async function resolveGeoLocation(): Promise<GeoLocation> {
  try {
    const response = await fetch('https://ipapi.co/json/', {
      signal: AbortSignal.timeout(8_000),
    });

    if (!response.ok) {
      return DEFAULT_GEO;
    }

    const data = (await response.json()) as {
      latitude?: number;
      longitude?: number;
      city?: string;
      region?: string;
      country_code?: string;
    };

    if (typeof data.latitude !== 'number' || typeof data.longitude !== 'number') {
      return DEFAULT_GEO;
    }

    return {
      latitude: data.latitude,
      longitude: data.longitude,
      ...(data.city ? { city: data.city } : {}),
      ...(data.region ? { region: data.region } : {}),
      ...(data.country_code ? { country: data.country_code } : {}),
    };
  } catch {
    return DEFAULT_GEO;
  }
}

/** Format a geo location for display labels. */
export function formatGeoLabel(geo: GeoLocation): string {
  const parts = [geo.city, geo.region].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : 'Local';
}
