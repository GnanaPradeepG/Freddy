import type { ReactWidgetRegistry } from '@jarvis/ui';

import { AttentionWidget } from './AttentionWidget.js';
import { ClockWidget } from './ClockWidget.js';
import { ConnectivityWidget } from './ConnectivityWidget.js';
import { DeviceStatusWidget } from './DeviceStatusWidget.js';
import { EnvironmentWidget } from './EnvironmentWidget.js';
import { GreetingWidget } from './GreetingWidget.js';
import { NextEventWidget } from './NextEventWidget.js';
import { PlaceholderWidget } from './PlaceholderWidget.js';
import { PresenceWidget } from './PresenceWidget.js';
import { RemindersWidget } from './RemindersWidget.js';
import { RotatingInfoWidget } from './RotatingInfoWidget.js';
import { SuggestionWidget } from './SuggestionWidget.js';
import { TasksWidget } from './TasksWidget.js';
import { TodaySummaryWidget } from './TodaySummaryWidget.js';
import { VoiceStateWidget } from './VoiceStateWidget.js';

const widgetComponents = {
  'core.greeting': GreetingWidget,
  'core.clock': ClockWidget,
  'core.next-event': NextEventWidget,
  'core.today-summary': TodaySummaryWidget,
  'core.tasks': TasksWidget,
  'core.environment': EnvironmentWidget,
  'core.connectivity': ConnectivityWidget,
  'core.voice-state': VoiceStateWidget,
  'core.presence': PresenceWidget,
  'core.reminders': RemindersWidget,
  'core.suggestion': SuggestionWidget,
  'core.device-status': DeviceStatusWidget,
  'core.rotating-info': RotatingInfoWidget,
  'core.attention': AttentionWidget,
  'core.placeholder': PlaceholderWidget,
} as const;

export type WidgetTypeId = keyof typeof widgetComponents;

/** Maps widget type IDs to React components for the dashboard. */
export const widgetRegistry: ReactWidgetRegistry = {
  resolve(widgetTypeId: string) {
    return widgetComponents[widgetTypeId as WidgetTypeId];
  },
};
