import { describe, expect, it } from 'vitest';

import { detectAmbientPeriod, greetingForPeriod } from './detectPeriod.js';
import { resolveAmbientState } from './resolveAmbientState.js';
import { ambientThemeToCssVars } from './themeTokens.js';

describe('detectAmbientPeriod', () => {
  it('detects morning hours', () => {
    expect(detectAmbientPeriod(new Date('2026-08-05T08:00:00'))).toBe('morning');
  });

  it('detects afternoon hours', () => {
    expect(detectAmbientPeriod(new Date('2026-08-05T14:00:00'))).toBe('afternoon');
  });

  it('detects evening hours', () => {
    expect(detectAmbientPeriod(new Date('2026-08-05T19:00:00'))).toBe('evening');
  });

  it('detects night hours before midnight', () => {
    expect(detectAmbientPeriod(new Date('2026-08-05T23:00:00'))).toBe('night');
  });

  it('detects night hours after midnight', () => {
    expect(detectAmbientPeriod(new Date('2026-08-05T02:00:00'))).toBe('night');
  });
});

describe('greetingForPeriod', () => {
  it('returns period-appropriate greetings', () => {
    expect(greetingForPeriod('morning')).toBe('Good Morning');
    expect(greetingForPeriod('night')).toBe('Good Night');
  });
});

describe('resolveAmbientState', () => {
  it('derives placeholder content from time', () => {
    const state = resolveAmbientState({ date: new Date('2026-08-05T08:00:00') });

    expect(state.period).toBe('morning');
    expect(state.theme).toBe('morning');
    expect(state.greeting).toBe('Good Morning');
    expect(state.statusMessage).toContain('calm start');
    expect(state.animationIntensity).toBe('elevated');
  });

  it('appends a display name to the greeting', () => {
    const state = resolveAmbientState({
      date: new Date('2026-08-05T14:00:00'),
      name: 'Alex',
    });

    expect(state.greeting).toBe('Good Afternoon, Alex');
  });

  it('applies overrides', () => {
    const state = resolveAmbientState({
      date: new Date('2026-08-05T14:00:00'),
      overrides: { listening: 'listening', statusMessage: 'Custom status.' },
    });

    expect(state.listening).toBe('listening');
    expect(state.statusMessage).toBe('Custom status.');
  });
});

describe('ambientThemeToCssVars', () => {
  it('emits theme tokens for each period', () => {
    const morning = ambientThemeToCssVars('morning', 'elevated');
    const night = ambientThemeToCssVars('night', 'minimal');

    expect(morning['--ambient-canvas-bg']).toContain('hsl');
    expect(night['--ambient-breathe-duration']).toBe('12s');
    expect(morning['--ambient-breathe-duration']).toBe('6s');
  });
});
