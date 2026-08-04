import type { WorkspaceFrame } from '@jarvis/shared';

/**
 * Portrait-first ambient WorkspaceFrame fixture.
 * Regions are positioned by the engine contract — renderer stays dumb.
 * Target: 1080 × 1920 vertical display.
 */
export const defaultWorkspaceFrame: WorkspaceFrame = {
  frameId: 'frame-ambient-portrait',
  timestamp: new Date().toISOString(),
  context: {
    primary: {
      id: 'ambient',
      name: 'Ambient',
      priority: 60,
    },
    secondary: [],
    confidence: 1,
    activatedBy: 'time',
  },
  deviceProfile: 'vertical-display',
  surfaces: [
    {
      id: 'primary',
      bounds: { x: 0, y: 0, width: 100, height: 100, unit: 'percent' },
    },
    {
      id: 'ambient',
      bounds: { x: 0, y: 92, width: 100, height: 8, unit: 'percent' },
    },
  ],
  widgets: [
    {
      instanceId: 'greeting-1',
      widgetTypeId: 'core.greeting',
      bounds: { x: 0, y: 7, width: 100, height: 12, unit: 'percent' },
      zIndex: 20,
      visibility: 'visible',
      emphasis: 'highlight',
      config: {},
    },
    {
      instanceId: 'clock-1',
      widgetTypeId: 'core.clock',
      bounds: { x: 0, y: 20, width: 100, height: 18, unit: 'percent' },
      zIndex: 20,
      visibility: 'visible',
      emphasis: 'highlight',
      config: {
        format24h: false,
        showSeconds: false,
      },
    },
    {
      instanceId: 'context-1',
      widgetTypeId: 'core.context',
      bounds: { x: 0, y: 40, width: 100, height: 10, unit: 'percent' },
      zIndex: 10,
      visibility: 'visible',
      emphasis: 'normal',
      config: {
        message: 'Nothing important right now.',
      },
    },
    {
      instanceId: 'focus-1',
      widgetTypeId: 'core.focus',
      bounds: { x: 0, y: 50, width: 100, height: 36, unit: 'percent' },
      zIndex: 5,
      visibility: 'visible',
      emphasis: 'normal',
      config: {
        label: 'Focus space',
      },
    },
    {
      instanceId: 'status-1',
      widgetTypeId: 'core.status',
      bounds: { x: 0, y: 90, width: 100, height: 8, unit: 'percent' },
      zIndex: 30,
      visibility: 'visible',
      emphasis: 'normal',
      config: {
        internet: 'Online',
        listening: 'Idle',
        temperature: '22°',
      },
    },
  ],
  animations: {
    widgets: [
      { instanceId: 'greeting-1', type: 'enter', durationMs: 900 },
      { instanceId: 'clock-1', type: 'enter', durationMs: 900 },
      { instanceId: 'context-1', type: 'enter', durationMs: 900 },
      { instanceId: 'focus-1', type: 'enter', durationMs: 1100 },
      { instanceId: 'status-1', type: 'enter', durationMs: 1000 },
    ],
    global: {
      durationMs: 900,
      easing: 'ease-out',
      reducedMotion: false,
    },
  },
  assistant: {
    visible: false,
    state: 'idle',
  },
  metadata: {
    generatedBy: 'workspace-engine',
    aiInfluence: 0,
    fallbackMode: true,
  },
};
