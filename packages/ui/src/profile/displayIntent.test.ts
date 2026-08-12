import { describe, expect, it } from 'vitest';

import { detectDisplayIntent, resolveDisplayIntent } from './displayIntent.js';

describe('detectDisplayIntent', () => {
  it('returns wall for raspberry-pi device profile', () => {
    expect(
      detectDisplayIntent({ width: 1080, height: 1920 }, 'raspberry-pi'),
    ).toBe('wall');
  });

  it('returns wall for vertical-display device profile', () => {
    expect(
      detectDisplayIntent({ width: 1080, height: 1920 }, 'vertical-display'),
    ).toBe('wall');
  });

  it('returns mobile for narrow viewports', () => {
    expect(detectDisplayIntent({ width: 390, height: 844 })).toBe('mobile');
  });

  it('returns tablet for medium viewports', () => {
    expect(detectDisplayIntent({ width: 768, height: 1024 })).toBe('tablet');
  });

  it('returns desktop for wide viewports', () => {
    expect(detectDisplayIntent({ width: 1920, height: 1080 })).toBe('desktop');
  });
});

describe('resolveDisplayIntent', () => {
  it('honors explicit setting over auto detection', () => {
    expect(
      resolveDisplayIntent({
        viewport: { width: 1920, height: 1080 },
        setting: 'wall',
      }),
    ).toBe('wall');
  });

  it('forces wall when previewWallMode is enabled', () => {
    expect(
      resolveDisplayIntent({
        viewport: { width: 1920, height: 1080 },
        setting: 'desktop',
        previewWallMode: true,
      }),
    ).toBe('wall');
  });
});
