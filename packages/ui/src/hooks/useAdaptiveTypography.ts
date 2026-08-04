import type { TypographyScale } from '@jarvis/shared';

import { useWorkspaceProfileContext } from '../profile/WorkspaceProfileProvider.js';

export type DisplayTextSize = keyof TypographyScale;

export interface AdaptiveTypographyTokens {
  typography: TypographyScale;
  /** Tailwind text size classes keyed by DisplayText variant. */
  sizeClasses: Record<DisplayTextSize, string>;
  /** CSS variable map for programmatic styling. */
  cssVars: Record<`--type-${DisplayTextSize}`, string>;
}

const SIZE_CLASS_MAP: Record<DisplayTextSize, string> = {
  hero: 'text-[length:var(--type-hero)]',
  display: 'text-[length:var(--type-display)]',
  title: 'text-[length:var(--type-title)]',
  body: 'text-[length:var(--type-body)]',
  quiet: 'text-[length:var(--type-quiet)]',
  label: 'text-[length:var(--type-label)]',
};

/** Typography tokens derived from the active workspace profile. */
export function useAdaptiveTypography(): AdaptiveTypographyTokens {
  const { profile } = useWorkspaceProfileContext();
  const { typography } = profile;

  return {
    typography,
    sizeClasses: SIZE_CLASS_MAP,
    cssVars: {
      '--type-hero': typography.hero,
      '--type-display': typography.display,
      '--type-title': typography.title,
      '--type-body': typography.body,
      '--type-quiet': typography.quiet,
      '--type-label': typography.label,
    },
  };
}

/** Resolve a profile-aware text size class for DisplayText variants. */
export function typographySizeClass(size: DisplayTextSize): string {
  return SIZE_CLASS_MAP[size];
}
