import type {
  CalendarEvent,
  Reminder,
  ReminderSummary,
  TodaySummary,
  WorkspaceContext,
} from '@jarvis/shared';

import { formatEventTime } from '../time/formatTime.js';

function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Count meetings scheduled for the current local day. */
export function countTodayMeetings(events: CalendarEvent[], now: Date): number {
  return events.filter((event) => isSameLocalDay(new Date(event.startsAt), now)).length;
}

/** Derive glanceable today summary from schedule signals. */
export function deriveTodaySummary(
  context: Pick<WorkspaceContext, 'now' | 'upcomingEvents' | 'tasks' | 'reminders'>,
): TodaySummary {
  return {
    meetings: countTodayMeetings(context.upcomingEvents, context.now),
    tasks: context.tasks.filter((task) => !task.completed).length,
    reminders: context.reminders.length,
  };
}

/** Derive reminder counts for the summary region. */
export function deriveReminderSummary(
  reminders: Reminder[],
  now: Date,
): ReminderSummary {
  let dueToday = 0;
  let overdue = 0;

  for (const reminder of reminders) {
    if (!reminder.dueAt) {
      dueToday += 1;
      continue;
    }

    const due = new Date(reminder.dueAt);

    if (due.getTime() < now.getTime() && !isSameLocalDay(due, now)) {
      overdue += 1;
      continue;
    }

    if (isSameLocalDay(due, now)) {
      dueToday += 1;
    }
  }

  return { dueToday, overdue };
}

/** Subtle ambient suggestion from schedule and task context. */
export function deriveSmartSuggestion(
  context: Pick<
    WorkspaceContext,
    'now' | 'upcomingEvents' | 'tasks' | 'reminders' | 'weather'
  >,
): string {
  const nextEvent = context.upcomingEvents[0];

  if (nextEvent) {
    const starts = new Date(nextEvent.startsAt);
    const minutesUntil = Math.round((starts.getTime() - context.now.getTime()) / 60_000);

    if (minutesUntil > 0 && minutesUntil <= 30) {
      return `Leave in ${minutesUntil} min for your meeting.`;
    }

    if (minutesUntil > 30 && minutesUntil <= 90) {
      return `You have ${minutesUntil} free minutes.`;
    }
  }

  const pendingTasks = context.tasks.filter((task) => !task.completed);

  if (pendingTasks.length === 0 && context.reminders.length === 0) {
    return 'Nothing urgent right now.';
  }

  if (context.weather.condition.toLowerCase().includes('rain')) {
    return 'Rain expected this evening.';
  }

  return 'A calm rhythm — stay present.';
}

/** Next calendar event sorted by start time. */
export function getNextEvent(events: CalendarEvent[], now: Date): CalendarEvent | undefined {
  const upcoming = events
    .filter((event) => new Date(event.startsAt).getTime() >= now.getTime())
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());

  return upcoming[0] ?? events[0];
}

/** Format event duration from start/end when no label is provided. */
export function formatEventDuration(event: CalendarEvent): string | undefined {
  if (event.durationLabel) {
    return event.durationLabel;
  }

  if (!event.endsAt) {
    return undefined;
  }

  const minutes = Math.round(
    (new Date(event.endsAt).getTime() - new Date(event.startsAt).getTime()) / 60_000,
  );

  if (minutes < 60) {
    return `${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;

  return remainder > 0 ? `${hours}h ${remainder}m` : `${hours}h`;
}

/** Display label for voice/listening state. */
export function voiceStateLabel(state: WorkspaceContext['listeningState']): string {
  switch (state) {
    case 'idle':
      return 'Idle';
    case 'listening':
      return "I'm listening";
    case 'hearing':
      return 'Hearing';
    case 'thinking':
    case 'processing':
      return 'Thinking';
    case 'responding':
      return 'Responding';
  }
}

/** Uppercase cluster label for voice state. */
export function voiceStateClusterLabel(state: WorkspaceContext['listeningState']): string {
  switch (state) {
    case 'idle':
    case 'listening':
    case 'hearing':
      return 'Listening';
    case 'thinking':
    case 'processing':
      return 'Thinking';
    case 'responding':
      return 'Responding';
  }
}

export { formatEventTime };
