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
    regionX: 'clamp(1.5rem, 5vw, 3.5rem)',
    regionY: 'clamp(0.75rem, 2vh, 1.5rem)',
    gap: '1.25rem',
    statusGap: '1.25rem',
  },
  typography: {
    hero: 'clamp(2.75rem, 8vw, 5.5rem)',
    display: 'clamp(3.5rem, 12vw, 7.5rem)',
    title: 'clamp(1.75rem, 4.5vw, 2.75rem)',
    body: 'clamp(1.05rem, 2.2vw, 1.35rem)',
    quiet: 'clamp(0.95rem, 1.8vw, 1.15rem)',
    label: '0.7rem',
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
    regionX: 'clamp(2rem, 4vw, 4rem)',
    regionY: 'clamp(1rem, 2vh, 2rem)',
    gap: '1.5rem',
    statusGap: '1.5rem',
  },
  typography: {
    hero: 'clamp(2.5rem, 5vw, 4.5rem)',
    display: 'clamp(3rem, 7vw, 6rem)',
    title: 'clamp(1.5rem, 3vw, 2.25rem)',
    body: 'clamp(1rem, 1.6vw, 1.25rem)',
    quiet: 'clamp(0.9rem, 1.4vw, 1.05rem)',
    label: '0.68rem',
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
    hero: 'clamp(2.25rem, 7vw, 4.5rem)',
    display: 'clamp(2.75rem, 10vw, 6rem)',
    title: 'clamp(1.5rem, 4vw, 2.25rem)',
    body: 'clamp(1rem, 2vw, 1.2rem)',
    quiet: 'clamp(0.9rem, 1.6vw, 1.05rem)',
    label: '0.65rem',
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
    hero: 'clamp(2rem, 5vw, 3.5rem)',
    display: 'clamp(2.5rem, 7vw, 5rem)',
    title: 'clamp(1.35rem, 3vw, 2rem)',
    body: 'clamp(0.95rem, 1.5vw, 1.15rem)',
    quiet: 'clamp(0.85rem, 1.3vw, 1rem)',
    label: '0.62rem',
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
    hero: 'clamp(1.75rem, 9vw, 2.75rem)',
    display: 'clamp(2.25rem, 12vw, 3.75rem)',
    title: 'clamp(1.25rem, 5vw, 1.75rem)',
    body: 'clamp(0.95rem, 3.5vw, 1.1rem)',
    quiet: 'clamp(0.85rem, 3vw, 1rem)',
    label: '0.6rem',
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
