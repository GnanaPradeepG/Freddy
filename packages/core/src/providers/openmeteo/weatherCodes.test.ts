import { describe, expect, it } from 'vitest';

import { weatherCodeLabel } from '../openmeteo/weatherCodes.js';

describe('weatherCodeLabel', () => {
  it('maps common WMO codes', () => {
    expect(weatherCodeLabel(0)).toBe('Clear');
    expect(weatherCodeLabel(2)).toBe('Partly Cloudy');
    expect(weatherCodeLabel(61)).toBe('Light Rain');
  });

  it('falls back for unknown codes', () => {
    expect(weatherCodeLabel(404)).toBe('Unknown');
  });
});
