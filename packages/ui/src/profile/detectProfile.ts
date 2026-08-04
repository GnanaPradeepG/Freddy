import type { DeviceProfileId, ViewportMetrics, WorkspaceProfileId } from '@jarvis/shared';

/** Central viewport-based profile detection — no component-level media queries. */
export function detectWorkspaceProfile(viewport: ViewportMetrics): WorkspaceProfileId {
  const { width, height } = viewport;
  const shortest = Math.min(width, height);
  const longest = Math.max(width, height);
  const isPortrait = height >= width;

  if (shortest <= 480) {
    return 'phone';
  }

  if (shortest <= 900) {
    return isPortrait ? 'tablet-portrait' : 'tablet-landscape';
  }

  if (isPortrait && longest >= 900) {
    return 'portrait-monitor';
  }

  return 'desktop';
}

/** Optional engine device profile hints for kiosk and fixed deployments. */
export function deviceProfileHint(profileId: DeviceProfileId): WorkspaceProfileId | null {
  switch (profileId) {
    case 'phone':
      return 'phone';
    case 'tablet':
      return null;
    case 'desktop':
      return 'desktop';
    case 'vertical-display':
    case 'smart-display':
    case 'smart-mirror':
      return 'portrait-monitor';
    case 'television':
      return 'desktop';
    case 'raspberry-pi':
      return 'portrait-monitor';
    case 'xr-headset':
      return 'desktop';
    default:
      return null;
  }
}

/** Resolve tablet hint using viewport orientation. */
export function resolveTabletHint(viewport: ViewportMetrics): WorkspaceProfileId {
  return viewport.height >= viewport.width ? 'tablet-portrait' : 'tablet-landscape';
}
