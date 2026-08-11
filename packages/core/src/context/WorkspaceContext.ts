/**
 * Re-export WorkspaceContext contracts from @jarvis/shared.
 * Core owns the runtime that produces them; shared owns the type contract.
 */
export type {
  AmbientThemeId,
  AnimationIntensity,
  AttentionFocus,
  CalendarEvent,
  ConnectivityInfo,
  DeviceHealth,
  DeviceIdentity,
  DeviceInfo,
  InternetStatus,
  ListeningState,
  PeriodOfDay,
  PresenceState,
  Reminder,
  ReminderSummary,
  RoomEnvironment,
  RotatingInfoItem,
  Task,
  TodaySummary,
  WeatherSnapshot,
  WorkspaceAttentionMode,
  WorkspaceContext,
} from '@jarvis/shared';

import type { WorkspaceContext } from '@jarvis/shared';

import {
  deriveReminderSummary,
  deriveSmartSuggestion,
  deriveTodaySummary,
} from '../ambient/missionData.js';
import { animationIntensityForPeriod, detectPeriodOfDay } from '../ambient/periodOfDay.js';
import { deriveStatusMessage } from '../ambient/statusMessage.js';
import {
  formatCompactDate,
  formatCurrentDate,
  formatCurrentTime,
} from '../time/formatTime.js';

/** Create a safe empty context used before the first successful aggregation. */
export function createEmptyWorkspaceContext(now: Date = new Date()): WorkspaceContext {
  const periodOfDay = detectPeriodOfDay(now);
  const tasks = [
    {
      id: 'placeholder-task',
      title: 'Review schedule',
      priority: 'normal' as const,
      completed: false,
    },
  ];

  const draft: WorkspaceContext = {
    now,
    currentTime: formatCurrentTime(now),
    currentDate: formatCurrentDate(now),
    compactDate: formatCompactDate(now),
    periodOfDay,
    weather: { temperature: '—', condition: 'Unknown' },
    room: { temperature: '—', humidity: '—' },
    connectivity: { status: 'offline' },
    internetStatus: 'offline',
    device: {
      health: 'healthy',
      batteryPercent: 100,
      memoryUsagePercent: 0,
      cpuLoadPercent: 0,
    },
    deviceIdentity: {
      name: 'Jarvis',
      platform: 'Unknown',
    },
    upcomingEvents: [],
    reminders: [],
    reminderSummary: { dueToday: 0, overdue: 0 },
    tasks,
    todaySummary: { meetings: 0, tasks: 1, reminders: 0 },
    statusMessage: 'Nothing scheduled — the workspace is clear.',
    smartSuggestion: 'Nothing urgent right now.',
    listeningState: 'idle',
    presence: 'home',
    rotatingInfo: [],
    attentionMode: 'idle',
    theme: periodOfDay,
    animationIntensity: animationIntensityForPeriod(periodOfDay),
  };

  return {
    ...draft,
    todaySummary: deriveTodaySummary(draft),
    reminderSummary: deriveReminderSummary(draft.reminders, now),
    smartSuggestion: deriveSmartSuggestion(draft),
    statusMessage: deriveStatusMessage(draft),
  };
}

/** Finalize derived ambient fields after provider patches are merged. */
export function finalizeWorkspaceContext(
  partial: Omit<
    WorkspaceContext,
    | 'periodOfDay'
    | 'theme'
    | 'animationIntensity'
    | 'statusMessage'
    | 'todaySummary'
    | 'reminderSummary'
    | 'smartSuggestion'
    | 'compactDate'
  > &
    Partial<
      Pick<
        WorkspaceContext,
        | 'periodOfDay'
        | 'theme'
        | 'animationIntensity'
        | 'statusMessage'
        | 'todaySummary'
        | 'reminderSummary'
        | 'smartSuggestion'
        | 'compactDate'
      >
    >,
): WorkspaceContext {
  const periodOfDay = partial.periodOfDay ?? detectPeriodOfDay(partial.now);
  const theme = partial.theme ?? periodOfDay;
  const animationIntensity =
    partial.animationIntensity ?? animationIntensityForPeriod(periodOfDay);
  const compactDate = partial.compactDate ?? formatCompactDate(partial.now);

  const draft: WorkspaceContext = {
    ...partial,
    periodOfDay,
    theme,
    animationIntensity,
    compactDate,
    statusMessage: partial.statusMessage ?? '',
    todaySummary:
      partial.todaySummary ??
      deriveTodaySummary({
        now: partial.now,
        upcomingEvents: partial.upcomingEvents,
        tasks: partial.tasks,
        reminders: partial.reminders,
      }),
    reminderSummary:
      partial.reminderSummary ?? deriveReminderSummary(partial.reminders, partial.now),
    smartSuggestion: partial.smartSuggestion ?? '',
  };

  return {
    ...draft,
    statusMessage: partial.statusMessage ?? deriveStatusMessage(draft),
    smartSuggestion: partial.smartSuggestion ?? deriveSmartSuggestion(draft),
  };
}
