import type { WorkspaceFrame } from '@jarvis/shared';

/** Hardcoded WorkspaceFrame fixture for the first renderer implementation. */
export const defaultWorkspaceFrame: WorkspaceFrame = {
  frameId: 'frame-mission-control-default',
  timestamp: new Date().toISOString(),
  context: {
    primary: {
      id: 'morning',
      name: 'Morning',
      priority: 70,
    },
    secondary: [],
    confidence: 1,
    activatedBy: 'time',
  },
  deviceProfile: 'desktop',
  surfaces: [
    {
      id: 'primary',
      bounds: { x: 0, y: 0, width: 100, height: 100, unit: 'percent' },
    },
  ],
  widgets: [
    {
      instanceId: 'clock-1',
      widgetTypeId: 'core.clock',
      bounds: { x: 8, y: 12, width: 28, height: 22, unit: 'percent' },
      zIndex: 10,
      visibility: 'visible',
      emphasis: 'highlight',
      config: {
        format24h: false,
        showSeconds: true,
      },
    },
    {
      instanceId: 'greeting-1',
      widgetTypeId: 'core.greeting',
      bounds: { x: 8, y: 38, width: 40, height: 18, unit: 'percent' },
      zIndex: 20,
      visibility: 'visible',
      emphasis: 'normal',
      config: {
        name: 'Commander',
      },
    },
    {
      instanceId: 'placeholder-1',
      widgetTypeId: 'core.placeholder',
      bounds: { x: 52, y: 12, width: 40, height: 44, unit: 'percent' },
      zIndex: 5,
      visibility: 'visible',
      emphasis: 'normal',
      config: {
        title: 'Coming Soon',
        message: 'Additional ambient widgets will appear here.',
      },
    },
  ],
  animations: {
    widgets: [],
    global: {
      durationMs: 300,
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
