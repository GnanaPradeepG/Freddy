import { describe, expect, it } from 'vitest';

import { weekNumber } from './weekNumber.js';

describe('weekNumber', () => {
  it('computes ISO week for 12 August 2026 as week 33', () => {
    expect(weekNumber(new Date(2026, 7, 12))).toBe(33);
  });
});
