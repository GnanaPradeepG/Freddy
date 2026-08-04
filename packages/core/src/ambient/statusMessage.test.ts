import { describe, expect, it } from 'vitest';

import type { WorkspaceContext } from '@jarvis/shared';

import { detectPeriodOfDay } from './periodOfDay.js';
import { deriveStatusMessage } from './statusMessage.js';

function baseContext(
  overrides: Partial<WorkspaceContext> = {},
): Pick<WorkspaceContext, 'now' | 'upcomingEvents' | 'reminders'> {
  return {
    now: new Date('2026-08-05T08:15:00'),
    upcomingEvents: [],
    reminders: [],
    ...overrides,
  };
}

describe('WorkspaceContext generation helpers', () => {
  it('detectPeriodOfDay maps morning hours', () => {
    expect(detectPeriodOfDay(new Date('2026-08-05T08:15:00'))).toBe('morning');
    expect(detectPeriodOfDay(new Date('2026-08-05T22:30:00'))).toBe('night');
  });

  it('deriveStatusMessage prefers the next upcoming event', () => {
    const message = deriveStatusMessage(
      baseContext({
        upcomingEvents: [
          {
            id: '1',
            title: 'Design Review',
            startsAt: '2026-08-05T09:30:00.000Z',
          },
        ],
      }),
    );

    expect(message).toContain('Design Review');
    expect(message.startsWith('Next:')).toBe(true);
  });

  it('deriveStatusMessage falls back to reminders', () => {
    const message = deriveStatusMessage(
      baseContext({
        reminders: [
          {
            id: '1',
            title: 'Submit Expense Report',
            dueAt: '2026-08-05T16:00:00.000Z',
            priority: 'high',
          },
        ],
      }),
    );

    expect(message).toContain('Submit Expense Report');
  });
});
