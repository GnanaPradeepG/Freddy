export { AmbientStateProvider, useAmbientState } from './AmbientStateProvider.js';
export type { AmbientStateProviderProps } from './AmbientStateProvider.js';

export { detectAmbientPeriod, greetingForPeriod, PERIOD_BOUNDARIES } from './detectPeriod.js';
export { listeningLabel, PERIOD_PLACEHOLDERS } from './placeholders.js';
export { resolveAmbientState } from './resolveAmbientState.js';
export type { ResolveAmbientStateInput } from './resolveAmbientState.js';
export { ambientThemeToCssVars, AMBIENT_THEME_TOKENS } from './themeTokens.js';
export type { AmbientThemeTokens } from './themeTokens.js';

export type {
  AmbientPeriod,
  AmbientState,
  AmbientStateContextValue,
  AmbientStateOverrides,
  AmbientTheme,
  AnimationIntensity,
  ListeningState,
} from './types.js';
