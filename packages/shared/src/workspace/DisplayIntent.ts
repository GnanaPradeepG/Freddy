/** Presentation intent — how the dashboard prioritizes information density. */
export type DisplayIntent = 'wall' | 'desktop' | 'tablet' | 'mobile' | 'console';

/** Information tier for ambient widget hierarchy. */
export type DisplayTier = 1 | 2 | 3;

export const DISPLAY_INTENTS: readonly DisplayIntent[] = [
  'wall',
  'desktop',
  'tablet',
  'mobile',
  'console',
] as const;

/** Default passive carousel timing — primary view dwell (ms). */
export const DEFAULT_CAROUSEL_PRIMARY_INTERVAL_MS = 18_000;
