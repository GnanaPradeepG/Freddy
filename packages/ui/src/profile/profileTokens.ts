import type { CSSProperties } from 'react';

import type { WorkspaceProfile } from '@jarvis/shared';

/** Map a workspace profile to CSS custom properties for ambient components. */
export function profileToCssVars(profile: WorkspaceProfile): CSSProperties {
  const { spacing, typography, animation, readableWidth } = profile;

  return {
    '--profile-readable-width': readableWidth,
    '--spacing-xs': spacing.xs,
    '--spacing-sm': spacing.sm,
    '--spacing-md': spacing.md,
    '--spacing-lg': spacing.lg,
    '--spacing-xl': spacing.xl,
    '--spacing-region-x': spacing.regionX,
    '--spacing-region-y': spacing.regionY,
    '--spacing-gap': spacing.gap,
    '--spacing-status-gap': spacing.statusGap,
    '--type-hero': typography.hero,
    '--type-display': typography.display,
    '--type-title': typography.title,
    '--type-body': typography.body,
    '--type-quiet': typography.quiet,
    '--type-label': typography.label,
    '--animation-duration-multiplier': String(animation.durationMultiplier),
    '--animation-entrance-duration': `${animation.entranceDurationMs}ms`,
    '--animation-max-concurrent': String(animation.maxConcurrentAnimations),
  } as CSSProperties;
}
