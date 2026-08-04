import type { InternetStatus, WorkspaceContext } from '@jarvis/shared';

/** Display label for internet status. */
export function internetStatusLabel(status: InternetStatus): string {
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

/** Display label for device health. */
export function deviceHealthLabel(health: WorkspaceContext['device']['health']): string {
  switch (health) {
    case 'healthy':
      return 'Healthy';
    case 'degraded':
      return 'Degraded';
    case 'critical':
      return 'Critical';
  }
}
