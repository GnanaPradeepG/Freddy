/**
 * Re-export WorkspaceContext contracts from @jarvis/shared.
 * Core owns the runtime that produces them; shared owns the type contract.
 */
export type {
  AmbientThemeId,
  AnimationIntensity,
  CalendarEvent,
  DeviceHealth,
  DeviceInfo,
  InternetStatus,
  ListeningState,
  PeriodOfDay,
  Reminder,
  WeatherSnapshot,
  WorkspaceContext,
} from '@jarvis/shared';

import type { WorkspaceContext } from '@jarvis/shared';

import { animationIntensityForPeriod, detectPeriodOfDay } from '../ambient/periodOfDay.js';
import { deriveStatusMessage } from '../ambient/statusMessage.js';
import { formatCurrentDate, formatCurrentTime } from '../time/formatTime.js';

/** Create a safe empty context used before the first successful aggregation. */
export function createEmptyWorkspaceContext(now: Date = new Date()): WorkspaceContext {
  const periodOfDay = detectPeriodOfDay(now);

  return {
    now,
    currentTime: formatCurrentTime(now),
    currentDate: formatCurrentDate(now),
    periodOfDay,
    weather: { temperature: '—', condition: 'Unknown' },
    internetStatus: 'offline',
    device: {
      health: 'healthy',
      batteryPercent: 100,
      memoryUsagePercent: 0,
      cpuLoadPercent: 0,
    },
    upcomingEvents: [],
    reminders: [],
    statusMessage: 'Nothing scheduled — the workspace is clear.',
    listeningState: 'idle',
    theme: periodOfDay,
    animationIntensity: animationIntensityForPeriod(periodOfDay),
  };
}

/** Finalize derived ambient fields after provider patches are merged. */
export function finalizeWorkspaceContext(
  partial: Omit<WorkspaceContext, 'periodOfDay' | 'theme' | 'animationIntensity' | 'statusMessage'> &
    Partial<Pick<WorkspaceContext, 'periodOfDay' | 'theme' | 'animationIntensity' | 'statusMessage'>>,
): WorkspaceContext {
  const periodOfDay = partial.periodOfDay ?? detectPeriodOfDay(partial.now);
  const theme = partial.theme ?? periodOfDay;
  const animationIntensity =
    partial.animationIntensity ?? animationIntensityForPeriod(periodOfDay);

  const draft: WorkspaceContext = {
    ...partial,
    periodOfDay,
    theme,
    animationIntensity,
    statusMessage: partial.statusMessage ?? '',
  };

  return {
    ...draft,
    statusMessage: partial.statusMessage ?? deriveStatusMessage(draft),
  };
}
