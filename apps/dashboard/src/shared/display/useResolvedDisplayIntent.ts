import { useMemo, useSyncExternalStore } from 'react';

import type { DeviceProfileId, DisplayIntent } from '@jarvis/shared';
import { detectWorkspaceProfile, resolveDisplayIntent, type ReadabilityPreview } from '@jarvis/ui';

import { useDashboardPreferences } from '@/shared/stores/dashboard-preferences';

let cachedViewport = { width: 1080, height: 1920 };

function subscribeViewport(onStoreChange: () => void) {
  window.addEventListener('resize', onStoreChange);
  window.addEventListener('orientationchange', onStoreChange);

  return () => {
    window.removeEventListener('resize', onStoreChange);
    window.removeEventListener('orientationchange', onStoreChange);
  };
}

function getViewportSnapshot() {
  const width = window.innerWidth;
  const height = window.innerHeight;

  if (cachedViewport.width !== width || cachedViewport.height !== height) {
    cachedViewport = { width, height };
  }

  return cachedViewport;
}

function deviceProfileForIntent(
  displayIntent: DisplayIntent,
  viewport: { width: number; height: number },
): DeviceProfileId {
  if (displayIntent === 'wall') {
    return 'raspberry-pi';
  }

  const profileId = detectWorkspaceProfile(viewport);
  if (profileId === 'portrait-monitor') {
    return 'vertical-display';
  }
  if (profileId === 'phone') {
    return 'phone';
  }
  return 'desktop';
}

/** Resolve effective display intent and related presentation hints from preferences + viewport. */
export function useResolvedDisplayIntent(): {
  displayIntent: DisplayIntent;
  deviceProfile: DeviceProfileId;
  carouselEnabled: boolean;
  carouselIntervalMs: number;
  readabilityPreview: ReadabilityPreview;
  viewport: { width: number; height: number };
} {
  const displayIntentSetting = useDashboardPreferences((state) => state.displayIntent);
  const previewWallMode = useDashboardPreferences((state) => state.previewWallMode);
  const carouselEnabled = useDashboardPreferences((state) => state.carouselEnabled);
  const carouselIntervalMs = useDashboardPreferences((state) => state.carouselIntervalMs);
  const readabilityPreview = useDashboardPreferences((state) => state.readabilityPreview);

  const viewport = useSyncExternalStore(
    subscribeViewport,
    getViewportSnapshot,
    () => ({ width: 1080, height: 1920 }),
  );

  const deviceHint = useMemo((): DeviceProfileId => {
    const profileId = detectWorkspaceProfile(viewport);
    if (profileId === 'portrait-monitor') {
      return 'vertical-display';
    }
    if (profileId === 'phone') {
      return 'phone';
    }
    return 'desktop';
  }, [viewport.width, viewport.height]);

  const profileId = detectWorkspaceProfile(viewport);

  const displayIntent = useMemo(
    () =>
      resolveDisplayIntent({
        viewport,
        setting: displayIntentSetting,
        previewWallMode,
        deviceProfile: deviceHint,
      }),
    [viewport.width, viewport.height, displayIntentSetting, previewWallMode, deviceHint],
  );

  const deviceProfile = useMemo(
    () => deviceProfileForIntent(displayIntent, viewport),
    [displayIntent, viewport.width, viewport.height],
  );

  const effectiveCarouselEnabled =
    carouselEnabled && (displayIntent === 'wall' || profileId === 'portrait-monitor');

  return {
    displayIntent,
    deviceProfile,
    carouselEnabled: effectiveCarouselEnabled,
    carouselIntervalMs,
    readabilityPreview,
    viewport,
  };
}
