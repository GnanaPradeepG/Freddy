import { beforeEach, describe, expect, it } from 'vitest';

import {
  DEFAULT_DASHBOARD_LAYOUT,
  DASHBOARD_LAYOUTS,
} from '@/layouts/types';
import { useDashboardPreferences } from '@/shared/stores/dashboard-preferences';
import { DEFAULT_CAROUSEL_PRIMARY_INTERVAL_MS } from '@jarvis/shared';

describe('dashboard preferences', () => {
  beforeEach(() => {
    useDashboardPreferences.setState({
      layoutId: DEFAULT_DASHBOARD_LAYOUT,
      displayIntent: 'auto',
      carouselEnabled: true,
      carouselIntervalMs: DEFAULT_CAROUSEL_PRIMARY_INTERVAL_MS,
      previewWallMode: false,
    });
  });

  it('defaults to ambient layout', () => {
    expect(useDashboardPreferences.getState().layoutId).toBe('ambient');
  });

  it('exposes ambient and command layout options', () => {
    expect(DASHBOARD_LAYOUTS.map((layout) => layout.id)).toEqual(['ambient', 'command']);
  });

  it('updates layout immediately', () => {
    useDashboardPreferences.getState().setLayoutId('command');
    expect(useDashboardPreferences.getState().layoutId).toBe('command');

    useDashboardPreferences.getState().setLayoutId('ambient');
    expect(useDashboardPreferences.getState().layoutId).toBe('ambient');
  });

  it('defaults display intent to auto with carousel enabled', () => {
    const state = useDashboardPreferences.getState();
    expect(state.displayIntent).toBe('auto');
    expect(state.carouselEnabled).toBe(true);
    expect(state.carouselIntervalMs).toBe(DEFAULT_CAROUSEL_PRIMARY_INTERVAL_MS);
  });

  it('clamps carousel interval to supported range', () => {
    useDashboardPreferences.getState().setCarouselIntervalMs(3000);
    expect(useDashboardPreferences.getState().carouselIntervalMs).toBe(8000);

    useDashboardPreferences.getState().setCarouselIntervalMs(120_000);
    expect(useDashboardPreferences.getState().carouselIntervalMs).toBe(60_000);
  });

  it('updates display profile controls', () => {
    useDashboardPreferences.getState().setDisplayIntent('wall');
    useDashboardPreferences.getState().setPreviewWallMode(true);
    useDashboardPreferences.getState().setCarouselEnabled(false);

    const state = useDashboardPreferences.getState();
    expect(state.displayIntent).toBe('wall');
    expect(state.previewWallMode).toBe(true);
    expect(state.carouselEnabled).toBe(false);
  });
});
