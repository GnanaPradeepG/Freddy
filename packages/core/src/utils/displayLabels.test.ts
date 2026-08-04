import { describe, expect, it } from 'vitest';

import type { WorkspaceContext } from '@jarvis/shared';

import { createEmptyWorkspaceContext } from '../context/WorkspaceContext.js';
import { deriveFocusLabel, internetStatusLabel } from './displayLabels.js';

function baseContext(overrides: Partial<WorkspaceContext> = {}): WorkspaceContext {
  return {
    ...createEmptyWorkspaceContext(new Date('2026-08-05T08:15:00')),
    ...overrides,
  };
}

describe('display labels', () => {
  it('maps internet status enums', () => {
    expect(internetStatusLabel('online')).toBe('Online');
    expect(internetStatusLabel('offline')).toBe('Offline');
    expect(internetStatusLabel('limited')).toBe('Limited');
  });

  it('deriveFocusLabel uses high-priority reminder', () => {
    expect(
      deriveFocusLabel(
        baseContext({
          reminders: [
            { id: '1', title: 'Clear inbox', priority: 'normal' },
            { id: '2', title: 'Submit Expense Report', priority: 'high' },
          ],
        }),
      ),
    ).toBe('Submit Expense Report');
  });
});
