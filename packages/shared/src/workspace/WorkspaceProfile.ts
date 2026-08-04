/** Presentation profile identifiers for adaptive workspace rendering. */
export type WorkspaceProfileId =
  | 'portrait-monitor'
  | 'desktop'
  | 'tablet-portrait'
  | 'tablet-landscape'
  | 'phone';

/** Content density tier for a workspace profile. */
export type WorkspaceDensity = 'compact' | 'comfortable' | 'spacious';

/** Spacing scale tokens consumed by ambient components. */
export interface SpacingScale {
  xs: string;
  sm: string;
  md: string;
  lg: string;
  xl: string;
  regionX: string;
  regionY: string;
  gap: string;
  statusGap: string;
}

/** Typography scale tokens consumed by ambient components. */
export interface TypographyScale {
  hero: string;
  display: string;
  title: string;
  body: string;
  quiet: string;
  label: string;
}

/** Widget sizing hints for profile-aware content regions. */
export interface WidgetSizingHints {
  minTouchTargetPx: number;
  preferredPadding: 'none' | 'compact' | 'region';
  contentMaxWidth: string;
}

/** Animation scale tokens for profile-aware motion budgets. */
export interface AnimationScale {
  durationMultiplier: number;
  maxConcurrentAnimations: number;
  entranceDurationMs: number;
  enableSprings: boolean;
}

/** Complete adaptive workspace profile — presentation tokens only. */
export interface WorkspaceProfile {
  id: WorkspaceProfileId;
  density: WorkspaceDensity;
  readableWidth: string;
  spacing: SpacingScale;
  typography: TypographyScale;
  widgetSizing: WidgetSizingHints;
  animation: AnimationScale;
}

/** Viewport metrics used for central profile detection. */
export interface ViewportMetrics {
  width: number;
  height: number;
}
