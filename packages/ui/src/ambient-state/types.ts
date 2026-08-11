/** Time-of-day period driving ambient atmosphere. */
export type AmbientPeriod = 'morning' | 'afternoon' | 'evening' | 'night';

/** Visual theme aligned with the active period. */
export type AmbientTheme = AmbientPeriod;

/** Placeholder assistant listening state — no voice integration. */
export type ListeningState =
  | 'idle'
  | 'listening'
  | 'hearing'
  | 'thinking'
  | 'responding'
  | 'processing';

/** Motion budget for ambient animations. */
export type AnimationIntensity = 'minimal' | 'subtle' | 'normal' | 'elevated';

/** Central ambient state exposed to the workspace UI. */
export interface AmbientState {
  greeting: string;
  period: AmbientPeriod;
  theme: AmbientTheme;
  listening: ListeningState;
  statusMessage: string;
  animationIntensity: AnimationIntensity;
}

/** Partial override for tests or future engine integration. */
export interface AmbientStateOverrides {
  greeting?: string;
  period?: AmbientPeriod;
  theme?: AmbientTheme;
  listening?: ListeningState;
  statusMessage?: string;
  animationIntensity?: AnimationIntensity;
}

export interface AmbientStateContextValue extends AmbientState {
  /** CSS custom properties for the active theme. */
  cssVars: Record<string, string>;
  /** Whether a period transition is in progress. */
  isTransitioning: boolean;
}
