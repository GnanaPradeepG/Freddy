import { describe, expect, it } from 'vitest';

import { detectWorkspaceProfile, resolveTabletHint } from './detectProfile.js';
import { resolveWorkspaceProfile } from './resolveProfile.js';

describe('detectWorkspaceProfile', () => {
  it('detects phone for narrow viewports', () => {
    expect(detectWorkspaceProfile({ width: 390, height: 844 })).toBe('phone');
  });

  it('detects tablet-portrait for medium portrait viewports', () => {
    expect(detectWorkspaceProfile({ width: 768, height: 1024 })).toBe('tablet-portrait');
  });

  it('detects tablet-landscape for medium landscape viewports', () => {
    expect(detectWorkspaceProfile({ width: 1024, height: 768 })).toBe('tablet-landscape');
  });

  it('detects portrait-monitor for tall portrait displays', () => {
    expect(detectWorkspaceProfile({ width: 1080, height: 1920 })).toBe('portrait-monitor');
  });

  it('detects desktop for wide landscape displays', () => {
    expect(detectWorkspaceProfile({ width: 1920, height: 1080 })).toBe('desktop');
  });
});

describe('resolveTabletHint', () => {
  it('returns tablet-portrait when height exceeds width', () => {
    expect(resolveTabletHint({ width: 800, height: 1200 })).toBe('tablet-portrait');
  });

  it('returns tablet-landscape when width exceeds height', () => {
    expect(resolveTabletHint({ width: 1200, height: 800 })).toBe('tablet-landscape');
  });
});

describe('resolveWorkspaceProfile', () => {
  it('applies raspberry-pi low-power animation overrides', () => {
    const profile = resolveWorkspaceProfile({
      viewport: { width: 1080, height: 1920 },
      deviceProfile: 'raspberry-pi',
    });

    expect(profile.id).toBe('portrait-monitor');
    expect(profile.animation.maxConcurrentAnimations).toBe(2);
    expect(profile.animation.enableSprings).toBe(false);
  });

  it('respects reduced motion from the frame', () => {
    const profile = resolveWorkspaceProfile({
      viewport: { width: 1080, height: 1920 },
      reducedMotion: true,
    });

    expect(profile.animation.entranceDurationMs).toBe(150);
    expect(profile.animation.enableSprings).toBe(false);
  });

  it('applies wall display intent typography overrides', () => {
    const profile = resolveWorkspaceProfile({
      viewport: { width: 1080, height: 1920 },
      displayIntent: 'wall',
    });

    expect(profile.density).toBe('spacious');
    expect(profile.typography.display).toContain('24rem');
  });
});
