import type { Reminder } from '@jarvis/shared';

import type { ProviderPatch, ReminderProvider } from '../../context/Provider.js';
import { atLocalTime } from '../../time/formatTime.js';

/** Mock reminders — local fixture only. */
export class MockReminderProvider implements ReminderProvider {
  readonly id = 'mock.reminders';
  readonly pollIntervalMs = 60_000;

  getReminders(now: Date): Reminder[] {
    return [
      {
        id: 'mock-reminder-expense',
        title: 'Submit Expense Report',
        dueAt: atLocalTime(now, 16, 0),
        priority: 'high',
      },
    ];
  }

  fetch(now: Date): ProviderPatch {
    return { reminders: this.getReminders(now) };
  }
}

export const mockReminderProvider = new MockReminderProvider();
