import type { ReactWidgetRegistry } from '@jarvis/ui';

import { ClockWidget } from './ClockWidget.js';
import { ContextWidget } from './ContextWidget.js';
import { FocusWidget } from './FocusWidget.js';
import { GreetingWidget } from './GreetingWidget.js';
import { PlaceholderWidget } from './PlaceholderWidget.js';
import { StatusBarWidget } from './StatusBarWidget.js';

const widgetComponents = {
  'core.clock': ClockWidget,
  'core.greeting': GreetingWidget,
  'core.context': ContextWidget,
  'core.focus': FocusWidget,
  'core.status': StatusBarWidget,
  'core.placeholder': PlaceholderWidget,
} as const;

export type WidgetTypeId = keyof typeof widgetComponents;

/** Maps widget type IDs to React components for the dashboard. */
export const widgetRegistry: ReactWidgetRegistry = {
  resolve(widgetTypeId: string) {
    return widgetComponents[widgetTypeId as WidgetTypeId];
  },
};
