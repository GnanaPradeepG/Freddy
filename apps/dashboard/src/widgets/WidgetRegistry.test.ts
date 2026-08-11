import { describe, expect, it } from 'vitest';

import { widgetRegistry } from './WidgetRegistry.js';

describe('widgetRegistry', () => {
  it('resolves registered widget components by type id', () => {
    expect(widgetRegistry.resolve('core.clock')).toBeDefined();
    expect(widgetRegistry.resolve('core.greeting')).toBeDefined();
    expect(widgetRegistry.resolve('core.next-event')).toBeDefined();
    expect(widgetRegistry.resolve('core.today-summary')).toBeDefined();
    expect(widgetRegistry.resolve('core.tasks')).toBeDefined();
    expect(widgetRegistry.resolve('core.environment')).toBeDefined();
    expect(widgetRegistry.resolve('core.connectivity')).toBeDefined();
    expect(widgetRegistry.resolve('core.voice-state')).toBeDefined();
    expect(widgetRegistry.resolve('core.presence')).toBeDefined();
    expect(widgetRegistry.resolve('core.reminders')).toBeDefined();
    expect(widgetRegistry.resolve('core.suggestion')).toBeDefined();
    expect(widgetRegistry.resolve('core.device-status')).toBeDefined();
    expect(widgetRegistry.resolve('core.rotating-info')).toBeDefined();
    expect(widgetRegistry.resolve('core.attention')).toBeDefined();
    expect(widgetRegistry.resolve('core.placeholder')).toBeDefined();
  });

  it('returns undefined for unknown widget type ids', () => {
    expect(widgetRegistry.resolve('core.unknown')).toBeUndefined();
  });
});
