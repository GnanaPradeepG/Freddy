import { describe, expect, it } from 'vitest';

import type { PlacedWidget } from '@jarvis/shared';

import { buildSecondarySlides } from './AmbientCarouselRenderer.js';

function widget(id: string, typeId: string): PlacedWidget {
  return {
    instanceId: id,
    widgetTypeId: typeId,
    bounds: { x: 0, y: 0, width: 100, height: 10, unit: 'percent' },
    zIndex: 10,
    visibility: 'visible',
    emphasis: 'normal',
    config: {},
  };
}

describe('buildSecondarySlides', () => {
  const tier2 = [
    widget('today-1', 'core.today-summary'),
    widget('tasks-1', 'core.tasks'),
    widget('reminders-1', 'core.reminders'),
    widget('suggestion-1', 'core.suggestion'),
  ];
  const tier3 = [widget('voice-1', 'core.voice-state')];

  it('never includes tier-1 widgets', () => {
    const slides = buildSecondarySlides(tier2, tier3, true, 18_000);
    expect(slides.every((slide) => slide.tier !== 1)).toBe(true);
  });

  it('groups tier-2 widgets into focused slides', () => {
    const slides = buildSecondarySlides(tier2, tier3, true, 18_000);
    expect(slides.map((slide) => slide.id)).toEqual([
      'secondary-today',
      'secondary-context',
      'secondary-status',
    ]);
    expect(slides[0]?.widgets.map((item) => item.widgetTypeId)).toEqual([
      'core.today-summary',
      'core.tasks',
    ]);
    expect(slides[1]?.widgets.map((item) => item.widgetTypeId)).toEqual([
      'core.reminders',
      'core.suggestion',
    ]);
  });

  it('returns no slides when carousel is disabled', () => {
    expect(buildSecondarySlides(tier2, tier3, false, 18_000)).toEqual([]);
  });

  it('omits empty groups from the rotation', () => {
    expect(
      buildSecondarySlides([widget('tasks-1', 'core.tasks')], [], true, 18_000),
    ).toHaveLength(1);
    expect(buildSecondarySlides([], tier3, true, 18_000)).toHaveLength(1);
    expect(buildSecondarySlides([], [], true, 18_000)).toHaveLength(0);
  });
});
