import { describe, expect, it } from 'vitest';

import type { WorkspaceContext } from '@jarvis/shared';

import {
  deriveContextMessage,
  deriveFocusLabel,
  internetStatusLabel,
} from './deriveContextMessage.js';

function baseContext(overrides: Partial<WorkspaceContext> = {}): WorkspaceContext {
  return {
    now: new Date('2026-08-05T09:15:00'),
    currentTime: '9:15 AM',
    currentDate: 'Wednesday, August 5',
    weather: { temperature: '22°', condition: 'Clear' },
    upcomingEvents: [],
    reminders: [],
    internetStatus: 'online',
    listeningState: 'idle',
    ...overrides,
  };
}

describe('deriveContextMessage', () => {
  it('prefers the next upcoming event', () => {
    const message = deriveContextMessage(
      baseContext({
        upcomingEvents: [
          {
            id: '1',
            title: 'Team standup',
            startsAt: '2026-08-05T10:00:00.000Z',
          },
        ],
      }),
    );

    expect(message).toContain('Team standup');
    expect(message.startsWith('Next:')).toBe(true);
  });

  it('falls back to reminders when there are no events', () => {
    const message = deriveContextMessage(
      baseContext({
        reminders: [
          {
            id: '1',
            title: 'Deep work block',
            dueAt: '2026-08-05T11:00:00.000Z',
            priority: 'high',
          },
        ],
      }),
    );

    expect(message).toContain('Deep work block');
  });
});

describe('deriveFocusLabel', () => {
  it('uses the high-priority reminder when present', () => {
    expect(
      deriveFocusLabel(
        baseContext({
          reminders: [
            { id: '1', title: 'Clear inbox', priority: 'normal' },
            { id: '2', title: 'Deep work block', priority: 'high' },
          ],
        }),
      ),
    ).toBe('Deep work block');
  });
});

describe('internetStatusLabel', () => {
  it('maps status enums to display labels', () => {
    expect(internetStatusLabel('online')).toBe('Online');
    expect(internetStatusLabel('offline')).toBe('Offline');
    expect(internetStatusLabel('limited')).toBe('Limited');
  });
});
