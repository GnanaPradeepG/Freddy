import type { SpacingScale } from '@jarvis/shared';

import { useWorkspaceProfileContext } from '../profile/WorkspaceProfileProvider.js';

export interface AdaptiveSpacingTokens {
  spacing: SpacingScale;
  /** Tailwind-compatible padding class for ambient region padding. */
  regionPaddingClass: string;
  /** Tailwind-compatible gap class for status and inline groups. */
  gapClass: string;
  /** CSS variable map for programmatic styling. */
  cssVars: {
    regionX: string;
    regionY: string;
    gap: string;
    statusGap: string;
  };
}

/** Spacing tokens derived from the active workspace profile. */
export function useAdaptiveSpacing(): AdaptiveSpacingTokens {
  const { profile } = useWorkspaceProfileContext();
  const { spacing } = profile;

  return {
    spacing,
    regionPaddingClass:
      'px-[length:var(--spacing-region-x)] py-[length:var(--spacing-region-y)]',
    gapClass: 'gap-[length:var(--spacing-gap)]',
    cssVars: {
      regionX: spacing.regionX,
      regionY: spacing.regionY,
      gap: spacing.gap,
      statusGap: spacing.statusGap,
    },
  };
}
