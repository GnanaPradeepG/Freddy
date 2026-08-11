import type { AmbientPeriod, AnimationIntensity, ListeningState } from './types.js';

export interface PeriodPlaceholder {
  statusMessage: string;
  animationIntensity: AnimationIntensity;
  /** Placeholder listening state when not cycling. */
  defaultListening: ListeningState;
}

/** Placeholder content per period — no API or AI integration. */
export const PERIOD_PLACEHOLDERS: Record<AmbientPeriod, PeriodPlaceholder> = {
  morning: {
    statusMessage: 'A calm start — nothing urgent on the horizon.',
    animationIntensity: 'elevated',
    defaultListening: 'idle',
  },
  afternoon: {
    statusMessage: 'Steady rhythm. Your afternoon is clear.',
    animationIntensity: 'normal',
    defaultListening: 'idle',
  },
  evening: {
    statusMessage: 'Winding down. Tomorrow can wait.',
    animationIntensity: 'subtle',
    defaultListening: 'idle',
  },
  night: {
    statusMessage: 'Quiet hours. The workspace rests with you.',
    animationIntensity: 'minimal',
    defaultListening: 'idle',
  },
};

/** Display label for a listening state in the status bar. */
export function listeningLabel(state: ListeningState): string {
  switch (state) {
    case 'idle':
      return 'Idle';
    case 'listening':
      return "I'm listening";
    case 'hearing':
      return 'Hearing';
    case 'thinking':
    case 'processing':
      return 'Thinking';
    case 'responding':
      return 'Responding';
  }
}
