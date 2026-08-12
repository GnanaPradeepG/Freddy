import type { WorkspaceProfile, WorkspaceProfileId } from '@jarvis/shared';

/** Portrait-first baseline — primary vertical monitor target. */
const portraitMonitor: WorkspaceProfile = {
  id: 'portrait-monitor',
  density: 'comfortable',
  readableWidth: 'min(100%, 42rem)',
  spacing: {
    xs: '0.375rem',
    sm: '0.75rem',
    md: '1.25rem',
    lg: '2rem',
    xl: '3rem',
    regionX: 'clamp(2rem, 6vw, 4.5rem)',
    regionY: 'clamp(1.5rem, 4vh, 3rem)',
    gap: 'clamp(1.5rem, 4vh, 3rem)',
    statusGap: '1.25rem',
  },
  typography: {
    hero: 'clamp(3rem, max(8cqw, 5.5cqh), 7rem)',
    display: 'clamp(7rem, max(22cqw, 20cqh), 22rem)',
    title: 'clamp(2.5rem, max(6cqw, 5.5cqh), 4.25rem)',
    body: 'clamp(1.15rem, max(2.6cqw, 2.2cqh), 1.5rem)',
    quiet: 'clamp(1rem, max(2.1cqw, 1.8cqh), 1.25rem)',
    label: 'clamp(0.75rem, max(1.6cqw, 1.4cqh), 0.95rem)',
  },
  widgetSizing: {
    minTouchTargetPx: 44,
    preferredPadding: 'region',
    contentMaxWidth: '100%',
  },
  animation: {
    durationMultiplier: 1,
    maxConcurrentAnimations: 8,
    entranceDurationMs: 900,
    enableSprings: true,
  },
};

/** Landscape desktop and wide displays. */
const desktop: WorkspaceProfile = {
  id: 'desktop',
  density: 'comfortable',
  readableWidth: 'min(100%, 60rem)',
  spacing: {
    xs: '0.375rem',
    sm: '0.75rem',
    md: '1.5rem',
    lg: '2.25rem',
    xl: '3.5rem',
    regionX: 'clamp(2.5rem, 5vw, 5rem)',
    regionY: 'clamp(1.5rem, 3vh, 2.5rem)',
    gap: 'clamp(1.5rem, 3.5vh, 2.75rem)',
    statusGap: '1.5rem',
  },
  typography: {
    hero: 'clamp(2.75rem, max(6cqw, 5.5cqh), 6rem)',
    display: 'clamp(6rem, max(16cqw, 14cqh), 16rem)',
    title: 'clamp(2.15rem, max(4.5cqw, 4cqh), 3.5rem)',
    body: 'clamp(1.1rem, max(2cqw, 2.2cqh), 1.4rem)',
    quiet: 'clamp(0.95rem, max(1.6cqw, 1.8cqh), 1.15rem)',
    label: 'clamp(0.72rem, max(1.2cqw, 1.3cqh), 0.9rem)',
  },
  widgetSizing: {
    minTouchTargetPx: 40,
    preferredPadding: 'region',
    contentMaxWidth: '100%',
  },
  animation: {
    durationMultiplier: 1,
    maxConcurrentAnimations: 8,
    entranceDurationMs: 900,
    enableSprings: true,
  },
};

/** Tablet in portrait orientation. */
const tabletPortrait: WorkspaceProfile = {
  id: 'tablet-portrait',
  density: 'comfortable',
  readableWidth: 'min(100%, 36rem)',
  spacing: {
    xs: '0.375rem',
    sm: '0.625rem',
    md: '1rem',
    lg: '1.75rem',
    xl: '2.5rem',
    regionX: 'clamp(1.25rem, 4vw, 2.75rem)',
    regionY: 'clamp(0.625rem, 1.75vh, 1.25rem)',
    gap: '1rem',
    statusGap: '1rem',
  },
  typography: {
    hero: 'clamp(2.5rem, max(7cqw, 5.5cqh), 5.5rem)',
    display: 'clamp(5.5rem, max(14cqw, 13cqh), 14rem)',
    title: 'clamp(2rem, max(4.5cqw, 4cqh), 3.25rem)',
    body: 'clamp(1.05rem, max(2.3cqw, 2cqh), 1.35rem)',
    quiet: 'clamp(0.95rem, max(1.9cqw, 1.7cqh), 1.15rem)',
    label: 'clamp(0.74rem, max(1.5cqw, 1.3cqh), 0.9rem)',
  },
  widgetSizing: {
    minTouchTargetPx: 44,
    preferredPadding: 'region',
    contentMaxWidth: '100%',
  },
  animation: {
    durationMultiplier: 0.9,
    maxConcurrentAnimations: 5,
    entranceDurationMs: 800,
    enableSprings: true,
  },
};

/** Tablet in landscape orientation. */
const tabletLandscape: WorkspaceProfile = {
  id: 'tablet-landscape',
  density: 'compact',
  readableWidth: 'min(100%, 48rem)',
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    regionX: 'clamp(1.25rem, 3vw, 2.5rem)',
    regionY: 'clamp(0.5rem, 1.5vh, 1rem)',
    gap: '0.875rem',
    statusGap: '0.875rem',
  },
  typography: {
    hero: 'clamp(2.25rem, max(5.5cqw, 5cqh), 4.5rem)',
    display: 'clamp(5rem, max(12cqw, 12cqh), 12rem)',
    title: 'clamp(1.85rem, max(3.5cqw, 4cqh), 2.75rem)',
    body: 'clamp(1rem, max(1.8cqw, 2cqh), 1.3rem)',
    quiet: 'clamp(0.92rem, max(1.5cqw, 1.6cqh), 1.1rem)',
    label: 'clamp(0.7rem, max(1.2cqw, 1.2cqh), 0.88rem)',
  },
  widgetSizing: {
    minTouchTargetPx: 44,
    preferredPadding: 'compact',
    contentMaxWidth: '100%',
  },
  animation: {
    durationMultiplier: 0.85,
    maxConcurrentAnimations: 5,
    entranceDurationMs: 750,
    enableSprings: true,
  },
};

/** Phone — compact touch-first profile. */
const phone: WorkspaceProfile = {
  id: 'phone',
  density: 'compact',
  readableWidth: '100%',
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '0.75rem',
    lg: '1.25rem',
    xl: '1.75rem',
    regionX: 'clamp(1rem, 4vw, 1.5rem)',
    regionY: 'clamp(0.5rem, 1.5vh, 0.875rem)',
    gap: '0.75rem',
    statusGap: '0.75rem',
  },
  typography: {
    hero: 'clamp(2rem, max(9cqw, 6cqh), 3.25rem)',
    display: 'clamp(4rem, max(16cqw, 12cqh), 7rem)',
    title: 'clamp(1.65rem, max(5.5cqw, 4cqh), 2.35rem)',
    body: 'clamp(1rem, max(3.5cqw, 2.5cqh), 1.2rem)',
    quiet: 'clamp(0.92rem, max(3cqw, 2.2cqh), 1.05rem)',
    label: 'clamp(0.7rem, max(2.6cqw, 1.8cqh), 0.85rem)',
  },
  widgetSizing: {
    minTouchTargetPx: 48,
    preferredPadding: 'compact',
    contentMaxWidth: '100%',
  },
  animation: {
    durationMultiplier: 0.75,
    maxConcurrentAnimations: 3,
    entranceDurationMs: 650,
    enableSprings: false,
  },
};

/** Registry of all workspace presentation profiles. */
export const WORKSPACE_PROFILES: Record<WorkspaceProfileId, WorkspaceProfile> = {
  'portrait-monitor': portraitMonitor,
  desktop,
  'tablet-portrait': tabletPortrait,
  'tablet-landscape': tabletLandscape,
  phone,
};

/** Default profile — portrait-first. */
export const DEFAULT_WORKSPACE_PROFILE_ID: WorkspaceProfileId = 'portrait-monitor';

export function getWorkspaceProfile(id: WorkspaceProfileId): WorkspaceProfile {
  return WORKSPACE_PROFILES[id];
}
