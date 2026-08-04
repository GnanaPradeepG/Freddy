import type { Reminder } from '@jarvis/shared';

import type { RemindersProvider } from '../types.js';

function laterToday(base: Date, hours: number, minutes: number): string {
  const date = new Date(base);
  date.setHours(hours, minutes, 0, 0);

  if (date.getTime() <= base.getTime()) {
    date.setDate(date.getDate() + 1);
  }

  return date.toISOString();
}

/** Mock reminders — local fixture only. */
export class MockRemindersProvider implements RemindersProvider {
  getReminders(now: Date): Reminder[] {
    return [
      {
        id: 'mock-reminder-focus',
        title: 'Deep work block',
        dueAt: laterToday(now, 11, 0),
        priority: 'high',
      },
      {
        id: 'mock-reminder-inbox',
        title: 'Clear inbox',
        dueAt: laterToday(now, 16, 30),
        priority: 'normal',
      },
    ];
  }
}

export const mockRemindersProvider = new MockRemindersProvider();
