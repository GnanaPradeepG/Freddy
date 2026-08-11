import type { Reminder } from '@jarvis/shared';

import { BaseProvider } from '../../context/BaseProvider.js';
import type { ProviderPatch, ReminderProvider } from '../../context/Provider.js';
import { atLocalTime } from '../../time/formatTime.js';

/** Mock reminders — local fixture only. */
export class MockReminderProvider extends BaseProvider implements ReminderProvider {
  private reminders: Reminder[] | null = null;
  private cleared = false;

  constructor() {
    super({
      id: 'mock.reminders',
      name: 'Reminders Mock Provider',
      type: 'mock',
      mode: 'mock',
      capabilities: ['reminders'],
      version: '0.1.0',
      icon: 'R',
      pollIntervalMs: 60_000,
    });
  }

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
      {
        id: 'mock-reminder-call',
        title: 'Call pharmacy',
        dueAt: atLocalTime(now, 14, 0),
        priority: 'normal',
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

  protected readPatch(now: Date): ProviderPatch {
    return { reminders: this.getReminders(now) };
  }
}

export const mockReminderProvider = new MockReminderProvider();
