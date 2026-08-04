import { describe, expect, it } from 'vitest';

import { widgetRegistry } from './WidgetRegistry.js';

describe('widgetRegistry', () => {
  it('resolves registered widget components by type id', () => {
    expect(widgetRegistry.resolve('core.clock')).toBeDefined();
    expect(widgetRegistry.resolve('core.greeting')).toBeDefined();
    expect(widgetRegistry.resolve('core.placeholder')).toBeDefined();
  });

  it('returns undefined for unknown widget type ids', () => {
    expect(widgetRegistry.resolve('core.unknown')).toBeUndefined();
  });
});
