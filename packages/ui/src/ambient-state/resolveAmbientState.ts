import { detectAmbientPeriod, greetingForPeriod } from './detectPeriod.js';
import { PERIOD_PLACEHOLDERS } from './placeholders.js';
import type { AmbientState, AmbientStateOverrides } from './types.js';

export interface ResolveAmbientStateInput {
  date: Date;
  listening?: AmbientState['listening'];
  overrides?: AmbientStateOverrides;
  /** Optional name appended to greeting. */
  name?: string;
}

/** Derive ambient state from time and placeholder content. */
export function resolveAmbientState({
  date,
  listening,
  overrides,
  name,
}: ResolveAmbientStateInput): AmbientState {
  const period = overrides?.period ?? detectAmbientPeriod(date);
  const placeholders = PERIOD_PLACEHOLDERS[period];
  const baseGreeting = overrides?.greeting ?? greetingForPeriod(period);
  const greeting = name ? `${baseGreeting}, ${name}` : baseGreeting;

  return {
    greeting,
    period,
    theme: overrides?.theme ?? period,
    listening: overrides?.listening ?? listening ?? placeholders.defaultListening,
    statusMessage: overrides?.statusMessage ?? placeholders.statusMessage,
    animationIntensity: overrides?.animationIntensity ?? placeholders.animationIntensity,
  };
}
