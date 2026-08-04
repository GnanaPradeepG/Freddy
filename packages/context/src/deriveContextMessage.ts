import type { WorkspaceContext } from '@jarvis/shared';

function formatEventTime(iso: string, now: Date): string {
  const date = new Date(iso);
  return date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Human-readable status line derived from WorkspaceContext.
 * Prefer upcoming events, then reminders — never hardcoded copy in widgets.
 */
export function deriveContextMessage(context: WorkspaceContext): string {
  const nextEvent = context.upcomingEvents[0];

  if (nextEvent) {
    return `Next: ${nextEvent.title} at ${formatEventTime(nextEvent.startsAt, context.now)}`;
  }

  const nextReminder = context.reminders[0];

  if (nextReminder) {
    if (nextReminder.dueAt) {
      return `Reminder: ${nextReminder.title} · ${formatEventTime(nextReminder.dueAt, context.now)}`;
    }

    return `Reminder: ${nextReminder.title}`;
  }

  return 'Nothing scheduled — the workspace is clear.';
}

/** Display label for internet status. */
export function internetStatusLabel(status: WorkspaceContext['internetStatus']): string {
  switch (status) {
    case 'online':
      return 'Online';
    case 'offline':
      return 'Offline';
    case 'limited':
      return 'Limited';
  }
}

/** Primary focus label from reminders / events. */
export function deriveFocusLabel(context: WorkspaceContext): string {
  const highPriority = context.reminders.find((reminder) => reminder.priority === 'high');

  if (highPriority) {
    return highPriority.title;
  }

  const nextReminder = context.reminders[0];

  if (nextReminder) {
    return nextReminder.title;
  }

  const nextEvent = context.upcomingEvents[0];

  if (nextEvent) {
    return nextEvent.title;
  }

  return 'Focus space';
}
