import type { DeviceProfileId, ViewportMetrics, WorkspaceProfile } from '@jarvis/shared';

import { detectWorkspaceProfile } from './detectProfile.js';
import { getWorkspaceProfile } from './profiles.js';

export interface ResolveProfileOptions {
  viewport: ViewportMetrics;
  deviceProfile?: DeviceProfileId;
  reducedMotion?: boolean;
}

/** Low-power overrides for constrained devices. */
const LOW_POWER_DEVICE_PROFILES: ReadonlySet<DeviceProfileId> = new Set([
  'raspberry-pi',
]);

/** Large-format overrides for distant viewing. */
const FAR_VIEW_DEVICE_PROFILES: ReadonlySet<DeviceProfileId> = new Set([
  'television',
  'smart-display',
]);

function applyDeviceOverrides(
  profile: WorkspaceProfile,
  deviceProfile?: DeviceProfileId,
  reducedMotion?: boolean,
): WorkspaceProfile {
  let next = profile;

  if (deviceProfile && LOW_POWER_DEVICE_PROFILES.has(deviceProfile)) {
    next = {
      ...next,
      animation: {
        ...next.animation,
        durationMultiplier: 0.6,
        maxConcurrentAnimations: 2,
        entranceDurationMs: 300,
        enableSprings: false,
      },
    };
  }

  if (deviceProfile && FAR_VIEW_DEVICE_PROFILES.has(deviceProfile)) {
    next = {
      ...next,
      density: 'spacious',
      readableWidth: 'min(100%, 52rem)',
      typography: {
        hero: 'clamp(3.25rem, 9vw, 6.25rem)',
        display: 'clamp(4rem, 14vw, 8.5rem)',
        title: 'clamp(2rem, 5vw, 3.25rem)',
        body: 'clamp(1.15rem, 2.4vw, 1.5rem)',
        quiet: 'clamp(1rem, 2vw, 1.25rem)',
        label: '0.75rem',
      },
    };
  }

  if (reducedMotion) {
    next = {
      ...next,
      animation: {
        ...next.animation,
        durationMultiplier: 0.1,
        maxConcurrentAnimations: 1,
        entranceDurationMs: 150,
        enableSprings: false,
      },
    };
  }

  return next;
}

/**
 * Resolve the active workspace profile from viewport metrics.
 * Viewport detection drives responsive adaptation; engine deviceProfile
 * applies kiosk and performance overrides without forcing layout profile.
 */
export function resolveWorkspaceProfile({
  viewport,
  deviceProfile,
  reducedMotion,
}: ResolveProfileOptions): WorkspaceProfile {
  const profileId = detectWorkspaceProfile(viewport);
  const base = getWorkspaceProfile(profileId);
  return applyDeviceOverrides(base, deviceProfile, reducedMotion);
}
