import type { WorkspaceContext } from '@jarvis/shared';

import { formatEventTime } from '../time/formatTime.js';

/**
 * Human-readable status line derived from schedule signals.
 * Prefer upcoming events, then reminders.
 */
export function deriveStatusMessage(
  context: Pick<WorkspaceContext, 'now' | 'upcomingEvents' | 'reminders'>,
): string {
  const nextEvent = context.upcomingEvents[0];

  if (nextEvent) {
    return `Next: ${nextEvent.title} at ${formatEventTime(nextEvent.startsAt)}`;
  }

  const nextReminder = context.reminders[0];

  if (nextReminder) {
    if (nextReminder.dueAt) {
      return `Reminder: ${nextReminder.title} · ${formatEventTime(nextReminder.dueAt)}`;
    }

    return `Reminder: ${nextReminder.title}`;
  }

  return 'Nothing scheduled — the workspace is clear.';
}
