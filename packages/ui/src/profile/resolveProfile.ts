import type {
  DeviceProfileId,
  DisplayIntent,
  ViewportMetrics,
  WorkspaceProfile,
} from '@jarvis/shared';

import { detectWorkspaceProfile } from './detectProfile.js';
import { getWorkspaceProfile } from './profiles.js';

export interface ResolveProfileOptions {
  viewport: ViewportMetrics;
  deviceProfile?: DeviceProfileId;
  reducedMotion?: boolean;
  /** Presentation intent — adjusts typography and spacing hierarchy. */
  displayIntent?: DisplayIntent;
  /** Dev-only readability preview — boosts typography hierarchy for distance testing. */
  readabilityPreview?: ReadabilityPreview;
}

/** Dev preview presets for validating across-room typography hierarchy. */
export type ReadabilityPreview = 'normal' | 'wall-display' | 'far-view';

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
        hero: 'clamp(3.25rem, max(9cqw, 7cqh), 7rem)',
        display: 'clamp(7rem, max(24cqw, 22cqh), 24rem)',
        title: 'clamp(2.75rem, max(7cqw, 6.5cqh), 4.75rem)',
        body: 'clamp(1.2rem, max(2.6cqw, 2.4cqh), 1.55rem)',
        quiet: 'clamp(1rem, max(2.1cqw, 2cqh), 1.25rem)',
        label: 'clamp(0.72rem, max(1.5cqw, 1.3cqh), 0.95rem)',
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

function applyDisplayIntentOverrides(
  profile: WorkspaceProfile,
  displayIntent: DisplayIntent,
): WorkspaceProfile {
  switch (displayIntent) {
    case 'wall':
      return {
        ...profile,
        density: 'spacious',
        readableWidth: 'min(100%, 48rem)',
        spacing: {
          ...profile.spacing,
          lg: 'clamp(2rem, 4vh, 3.5rem)',
          xl: 'clamp(3rem, 6vh, 5rem)',
          regionX: 'clamp(2rem, 6vw, 4.5rem)',
          regionY: 'clamp(1.25rem, 3vh, 2.5rem)',
          gap: 'clamp(1.5rem, 3vh, 2.75rem)',
          statusGap: 'clamp(1.25rem, 2.5vh, 2rem)',
        },
        typography: {
          hero: 'clamp(3.25rem, max(10cqw, 8cqh), 7.5rem)',
          display: 'clamp(8rem, max(28cqw, 24cqh), 24rem)',
          title: 'clamp(2.85rem, max(7.5cqw, 7cqh), 5rem)',
          body: 'clamp(1.15rem, max(2.5cqw, 2.3cqh), 1.5rem)',
          quiet: 'clamp(1rem, max(2.1cqw, 1.9cqh), 1.25rem)',
          label: 'clamp(0.85rem, max(1.8cqw, 1.6cqh), 1.05rem)',
        },
      };
    case 'console':
      return {
        ...profile,
        density: 'compact',
        typography: {
          ...profile.typography,
          display: 'clamp(3.5rem, min(10cqw, 12cqh), 6.5rem)',
          title: 'clamp(1.5rem, min(3cqw, 3.5cqh), 2.25rem)',
          body: 'clamp(0.95rem, min(1.6cqw, 1.8cqh), 1.15rem)',
          quiet: 'clamp(0.85rem, min(1.4cqw, 1.5cqh), 1rem)',
        },
      };
    case 'mobile':
      return profile;
    case 'tablet':
    case 'desktop':
    default:
      return profile;
  }
}

function applyReadabilityPreview(
  profile: WorkspaceProfile,
  preview: ReadabilityPreview,
): WorkspaceProfile {
  if (preview === 'normal') {
    return profile;
  }

  if (preview === 'wall-display') {
    return applyDisplayIntentOverrides(profile, 'wall');
  }

  return {
    ...profile,
    density: 'spacious',
    readableWidth: 'min(100%, 56rem)',
    spacing: {
      ...profile.spacing,
      lg: 'clamp(2.25rem, 4.5vh, 4rem)',
      xl: 'clamp(3.25rem, 6.5vh, 5.5rem)',
      regionX: 'clamp(2.25rem, 6.5vw, 5rem)',
      regionY: 'clamp(1.5rem, 3.5vh, 3rem)',
      gap: 'clamp(1.75rem, 3.5vh, 3rem)',
      statusGap: 'clamp(1.5rem, 3vh, 2.25rem)',
    },
    typography: {
      hero: 'clamp(3.5rem, max(11cqw, 9cqh), 8.5rem)',
      display: 'clamp(9rem, max(32cqw, 28cqh), 28rem)',
      title: 'clamp(3.15rem, max(8.5cqw, 8cqh), 5.5rem)',
      body: 'clamp(1.2rem, max(2.8cqw, 2.5cqh), 1.6rem)',
      quiet: 'clamp(1.05rem, max(2.2cqw, 2cqh), 1.3rem)',
      label: 'clamp(0.9rem, max(1.9cqw, 1.7cqh), 1.1rem)',
    },
  };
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
  displayIntent,
  readabilityPreview = 'normal',
}: ResolveProfileOptions): WorkspaceProfile {
  const profileId = detectWorkspaceProfile(viewport);
  const base = getWorkspaceProfile(profileId);
  let next = applyDeviceOverrides(base, deviceProfile, reducedMotion);

  if (displayIntent) {
    next = applyDisplayIntentOverrides(next, displayIntent);
  }

  return applyReadabilityPreview(next, readabilityPreview);
}
