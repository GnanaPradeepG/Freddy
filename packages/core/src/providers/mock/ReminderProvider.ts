import type { Reminder } from '@jarvis/shared';

import type { ProviderPatch, ReminderProvider } from '../../context/Provider.js';
import { atLocalTime } from '../../time/formatTime.js';

/** Mock reminders — local fixture only. */
export class MockReminderProvider implements ReminderProvider {
  readonly id = 'mock.reminders';
  readonly name = 'Reminders Mock Provider';
  readonly mode = 'mock' as const;
  readonly pollIntervalMs = 60_000;

  private reminders: Reminder[] | null = null;
  private cleared = false;

  getReminders(now: Date): Reminder[] {
    if (this.cleared) {
      return [];
    }

    if (this.reminders) {
      return this.reminders.map((reminder) => ({ ...reminder }));
    }

    return [
      {
        id: 'mock-reminder-expense',
        title: 'Submit Expense Report',
        dueAt: atLocalTime(now, 16, 0),
        priority: 'high',
      },
    ];
  }

  /** Replace reminders (diagnostics only). */
  setReminders(reminders: Reminder[]): void {
    this.cleared = false;
    this.reminders = reminders.map((reminder) => ({ ...reminder }));
  }

  /** Clear all reminders. */
  clearReminders(): void {
    this.cleared = true;
    this.reminders = [];
  }

  /** Restore built-in fixture reminders. */
  resetReminders(): void {
    this.cleared = false;
    this.reminders = null;
  }

  fetch(now: Date): ProviderPatch {
    return { reminders: this.getReminders(now) };
  }
}

export const mockReminderProvider = new MockReminderProvider();
