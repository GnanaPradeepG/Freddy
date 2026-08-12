import type { DisplayTier, PlacedWidget } from '@jarvis/shared';

/** Widget type → information tier for ambient hierarchy. */
export const WIDGET_DISPLAY_TIERS: Readonly<Record<string, DisplayTier>> = {
  'core.greeting': 1,
  'core.clock': 1,
  'core.next-event': 1,
  'core.environment': 1,
  'core.today-summary': 2,
  'core.tasks': 2,
  'core.reminders': 2,
  'core.suggestion': 2,
  'core.rotating-info': 2,
  'core.connectivity': 3,
  'core.voice-state': 3,
  'core.presence': 3,
  'core.device-status': 3,
};

const OVERLAY_WIDGET_TYPES = new Set(['core.attention']);

export function getWidgetDisplayTier(widget: PlacedWidget): DisplayTier | null {
  if (OVERLAY_WIDGET_TYPES.has(widget.widgetTypeId)) {
    return null;
  }

  const fromConfig = widget.config.displayTier;
  if (fromConfig === 1 || fromConfig === 2 || fromConfig === 3) {
    return fromConfig;
  }

  return WIDGET_DISPLAY_TIERS[widget.widgetTypeId] ?? 2;
}

export function isOverlayWidget(widget: PlacedWidget): boolean {
  return OVERLAY_WIDGET_TYPES.has(widget.widgetTypeId);
}
