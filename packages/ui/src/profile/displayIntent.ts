import type { DeviceProfileId, DisplayIntent, ViewportMetrics } from '@jarvis/shared';

export type DisplayIntentSetting = DisplayIntent | 'auto';

const WALL_DEVICE_PROFILES: ReadonlySet<DeviceProfileId> = new Set([
  'raspberry-pi',
  'vertical-display',
  'smart-display',
  'television',
  'smart-mirror',
]);

/** Resolve display intent from viewport metrics and optional device hint. */
export function detectDisplayIntent(
  viewport: ViewportMetrics,
  deviceProfile?: DeviceProfileId,
): DisplayIntent {
  if (deviceProfile && WALL_DEVICE_PROFILES.has(deviceProfile)) {
    return 'wall';
  }

  const shortest = Math.min(viewport.width, viewport.height);

  if (shortest <= 480) {
    return 'mobile';
  }

  if (shortest <= 900) {
    return 'tablet';
  }

  return 'desktop';
}

export interface ResolveDisplayIntentOptions {
  viewport: ViewportMetrics;
  deviceProfile?: DeviceProfileId;
  /** User preference — `'auto'` delegates to viewport detection. */
  setting?: DisplayIntentSetting;
  /** Dev console toggle — forces wall presentation for preview. */
  previewWallMode?: boolean;
}

/** Resolve the effective display intent from preferences and environment. */
export function resolveDisplayIntent({
  viewport,
  deviceProfile,
  setting = 'auto',
  previewWallMode = false,
}: ResolveDisplayIntentOptions): DisplayIntent {
  if (previewWallMode) {
    return 'wall';
  }

  if (setting !== 'auto') {
    return setting;
  }

  return detectDisplayIntent(viewport, deviceProfile);
}
