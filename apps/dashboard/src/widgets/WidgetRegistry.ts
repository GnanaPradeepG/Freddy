import type { ReactWidgetRegistry } from '@jarvis/ui';

import { ClockWidget } from './ClockWidget.js';
import { GreetingWidget } from './GreetingWidget.js';
import { PlaceholderWidget } from './PlaceholderWidget.js';

const widgetComponents = {
  'core.clock': ClockWidget,
  'core.greeting': GreetingWidget,
  'core.placeholder': PlaceholderWidget,
} as const;

export type WidgetTypeId = keyof typeof widgetComponents;

/** Maps widget type IDs to React components for the dashboard. */
export const widgetRegistry: ReactWidgetRegistry = {
  resolve(widgetTypeId: string) {
    return widgetComponents[widgetTypeId as WidgetTypeId];
  },
};
