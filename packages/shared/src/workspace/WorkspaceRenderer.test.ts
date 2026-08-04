import { describe, expect, it } from 'vitest';

import type { PlacedWidget, WorkspaceFrame } from './WorkspaceFrame.js';
import { boundsToStyle, getRenderableWidgets, toWidgetProps } from './WorkspaceRenderer.js';

function createWidget(overrides: Partial<PlacedWidget> = {}): PlacedWidget {
  return {
    instanceId: 'widget-1',
    widgetTypeId: 'core.clock',
    bounds: { x: 10, y: 20, width: 30, height: 40, unit: 'percent' },
    zIndex: 1,
    visibility: 'visible',
    emphasis: 'normal',
    config: { format24h: true },
    ...overrides,
  };
}

function createFrame(widgets: PlacedWidget[]): WorkspaceFrame {
  return {
    frameId: 'frame-test',
    timestamp: '2026-08-04T08:00:00.000Z',
    context: {
      primary: { id: 'work', name: 'Work', priority: 80 },
      secondary: [],
      confidence: 1,
      activatedBy: 'time',
    },
    deviceProfile: 'desktop',
    surfaces: [],
    widgets,
    animations: {
      widgets: [],
      global: { durationMs: 300, easing: 'ease-out', reducedMotion: false },
    },
    assistant: { visible: false, state: 'idle' },
    metadata: {
      generatedBy: 'workspace-engine',
      aiInfluence: 0,
      fallbackMode: true,
    },
  };
}

describe('getRenderableWidgets', () => {
  it('filters out hidden widgets', () => {
    const frame = createFrame([
      createWidget({ instanceId: 'visible-1', visibility: 'visible' }),
      createWidget({ instanceId: 'hidden-1', visibility: 'hidden' }),
      createWidget({ instanceId: 'collapsed-1', visibility: 'collapsed' }),
    ]);

    const result = getRenderableWidgets(frame);

    expect(result).toHaveLength(2);
    expect(result.map((widget) => widget.instanceId)).toEqual(['visible-1', 'collapsed-1']);
  });
});

describe('toWidgetProps', () => {
  it('maps placed widget fields to widget props', () => {
    const widget = createWidget({
      instanceId: 'clock-42',
      widgetTypeId: 'core.clock',
      emphasis: 'highlight',
      config: { showSeconds: false },
    });

    expect(toWidgetProps(widget)).toEqual({
      instanceId: 'clock-42',
      widgetTypeId: 'core.clock',
      config: { showSeconds: false },
      bounds: widget.bounds,
      emphasis: 'highlight',
      visibility: 'visible',
    });
  });
});

describe('boundsToStyle', () => {
  it('converts percent bounds to CSS values', () => {
    expect(
      boundsToStyle({ x: 8, y: 12, width: 28, height: 22, unit: 'percent' }),
    ).toEqual({
      left: '8%',
      top: '12%',
      width: '28%',
      height: '22%',
    });
  });

  it('converts pixel bounds to CSS values', () => {
    expect(boundsToStyle({ x: 16, y: 24, width: 320, height: 180, unit: 'px' })).toEqual({
      left: '16px',
      top: '24px',
      width: '320px',
      height: '180px',
    });
  });
});
