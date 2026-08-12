import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  DEFAULT_DASHBOARD_LAYOUT,
  type DashboardLayoutId,
} from '@/layouts/types';
import type { DisplayIntentSetting, ReadabilityPreview } from '@jarvis/ui';
import { DEFAULT_CAROUSEL_PRIMARY_INTERVAL_MS } from '@jarvis/shared';

interface DashboardPreferencesState {
  layoutId: DashboardLayoutId;
  displayIntent: DisplayIntentSetting;
  carouselEnabled: boolean;
  carouselIntervalMs: number;
  previewWallMode: boolean;
  readabilityPreview: ReadabilityPreview;
  setLayoutId: (layoutId: DashboardLayoutId) => void;
  setDisplayIntent: (displayIntent: DisplayIntentSetting) => void;
  setCarouselEnabled: (enabled: boolean) => void;
  setCarouselIntervalMs: (intervalMs: number) => void;
  setPreviewWallMode: (preview: boolean) => void;
  setReadabilityPreview: (preview: ReadabilityPreview) => void;
}

function isDashboardLayoutId(value: unknown): value is DashboardLayoutId {
  return value === 'ambient' || value === 'command';
}

function isReadabilityPreview(value: unknown): value is ReadabilityPreview {
  return value === 'normal' || value === 'wall-display' || value === 'far-view';
}

function isDisplayIntentSetting(value: unknown): value is DisplayIntentSetting {
  return (
    value === 'auto' ||
    value === 'wall' ||
    value === 'desktop' ||
    value === 'tablet' ||
    value === 'mobile' ||
    value === 'console'
  );
}

const memoryStorage = (() => {
  const map = new Map<string, string>();
  return {
    getItem: (name: string) => map.get(name) ?? null,
    setItem: (name: string, value: string) => {
      map.set(name, value);
    },
    removeItem: (name: string) => {
      map.delete(name);
    },
  };
})();

function preferencesStorage() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return memoryStorage;
  }
  return window.localStorage;
}

function clampCarouselInterval(intervalMs: number): number {
  return Math.min(60_000, Math.max(8_000, Math.round(intervalMs)));
}

/** Local dashboard UI preferences — presentation only, no backend. */
export const useDashboardPreferences = create<DashboardPreferencesState>()(
  persist(
    (set) => ({
      layoutId: DEFAULT_DASHBOARD_LAYOUT,
      displayIntent: 'auto',
      carouselEnabled: true,
      carouselIntervalMs: DEFAULT_CAROUSEL_PRIMARY_INTERVAL_MS,
      previewWallMode: false,
      readabilityPreview: 'normal',
      setLayoutId: (layoutId) => set({ layoutId }),
      setDisplayIntent: (displayIntent) => set({ displayIntent }),
      setCarouselEnabled: (carouselEnabled) => set({ carouselEnabled }),
      setCarouselIntervalMs: (carouselIntervalMs) =>
        set({ carouselIntervalMs: clampCarouselInterval(carouselIntervalMs) }),
      setPreviewWallMode: (previewWallMode) => set({ previewWallMode }),
      setReadabilityPreview: (readabilityPreview) => set({ readabilityPreview }),
    }),
    {
      name: 'jarvis.dashboard.preferences',
      storage: createJSONStorage(preferencesStorage),
      partialize: (state) => ({
        layoutId: state.layoutId,
        displayIntent: state.displayIntent,
        carouselEnabled: state.carouselEnabled,
        carouselIntervalMs: state.carouselIntervalMs,
        previewWallMode: state.previewWallMode,
        readabilityPreview: state.readabilityPreview,
      }),
      merge: (persisted, current) => {
        const record =
          persisted && typeof persisted === 'object'
            ? (persisted as Partial<DashboardPreferencesState>)
            : {};

        return {
          ...current,
          layoutId: isDashboardLayoutId(record.layoutId)
            ? record.layoutId
            : current.layoutId,
          displayIntent: isDisplayIntentSetting(record.displayIntent)
            ? record.displayIntent
            : current.displayIntent,
          carouselEnabled:
            typeof record.carouselEnabled === 'boolean'
              ? record.carouselEnabled
              : current.carouselEnabled,
          carouselIntervalMs:
            typeof record.carouselIntervalMs === 'number'
              ? clampCarouselInterval(record.carouselIntervalMs)
              : current.carouselIntervalMs,
          previewWallMode:
            typeof record.previewWallMode === 'boolean'
              ? record.previewWallMode
              : current.previewWallMode,
          readabilityPreview: isReadabilityPreview(record.readabilityPreview)
            ? record.readabilityPreview
            : current.readabilityPreview,
        };
      },
    },
  ),
);
