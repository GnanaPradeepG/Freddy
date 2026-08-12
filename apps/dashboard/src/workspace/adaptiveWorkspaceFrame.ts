import type { Bounds, DeviceProfileId, DisplayIntent, PlacedWidget, WorkspaceFrame, WorkspaceProfileId } from '@jarvis/shared';

type WidgetTemplate = {
  instanceId: string;
  widgetTypeId: string;
  bounds: Bounds;
  zIndex?: number;
  visibility?: PlacedWidget['visibility'];
  emphasis?: PlacedWidget['emphasis'];
  config?: Record<string, unknown>;
  profiles?: WorkspaceProfileId[];
};

function pct(x: number, y: number, width: number, height: number): Bounds {
  return { x, y, width, height, unit: 'percent' };
}

function widget(
  template: WidgetTemplate,
  profileId: WorkspaceProfileId,
): PlacedWidget | null {
  if (template.profiles && !template.profiles.includes(profileId)) {
    return null;
  }

  const { profiles: _profiles, ...placed } = template;

  return {
    ...placed,
    zIndex: placed.zIndex ?? 10,
    visibility: placed.visibility ?? 'visible',
    emphasis: placed.emphasis ?? 'normal',
    config: placed.config ?? {},
  };
}

const PORTRAIT_MONITOR: WidgetTemplate[] = [
  {
    instanceId: 'greeting-1',
    widgetTypeId: 'core.greeting',
    bounds: pct(0, 5, 100, 8),
    zIndex: 20,
    emphasis: 'highlight',
  },
  {
    instanceId: 'clock-1',
    widgetTypeId: 'core.clock',
    bounds: pct(0, 13, 100, 20),
    zIndex: 20,
    emphasis: 'highlight',
  },
  {
    instanceId: 'next-event-1',
    widgetTypeId: 'core.next-event',
    bounds: pct(0, 34, 100, 12),
    zIndex: 15,
    emphasis: 'highlight',
  },
  {
    instanceId: 'environment-1',
    widgetTypeId: 'core.environment',
    bounds: pct(0, 47, 100, 10),
    zIndex: 12,
    emphasis: 'highlight',
  },
  {
    instanceId: 'today-summary-1',
    widgetTypeId: 'core.today-summary',
    bounds: pct(0, 58, 46, 8),
    zIndex: 10,
  },
  {
    instanceId: 'reminders-1',
    widgetTypeId: 'core.reminders',
    bounds: pct(48, 58, 52, 8),
    zIndex: 10,
  },
  {
    instanceId: 'tasks-1',
    widgetTypeId: 'core.tasks',
    bounds: pct(0, 67, 100, 10),
    zIndex: 10,
  },
  {
    instanceId: 'suggestion-1',
    widgetTypeId: 'core.suggestion',
    bounds: pct(0, 78, 55, 7),
    zIndex: 8,
  },
  {
    instanceId: 'rotating-1',
    widgetTypeId: 'core.rotating-info',
    bounds: pct(55, 78, 45, 7),
    zIndex: 5,
  },
  {
    instanceId: 'connectivity-1',
    widgetTypeId: 'core.connectivity',
    bounds: pct(0, 88, 25, 9),
    zIndex: 30,
  },
  {
    instanceId: 'voice-1',
    widgetTypeId: 'core.voice-state',
    bounds: pct(25, 88, 25, 9),
    zIndex: 30,
  },
  {
    instanceId: 'presence-1',
    widgetTypeId: 'core.presence',
    bounds: pct(50, 88, 25, 9),
    zIndex: 30,
  },
  {
    instanceId: 'device-1',
    widgetTypeId: 'core.device-status',
    bounds: pct(75, 88, 25, 9),
    zIndex: 30,
  },
  {
    instanceId: 'attention-1',
    widgetTypeId: 'core.attention',
    bounds: pct(0, 0, 100, 100),
    zIndex: 50,
    emphasis: 'critical',
  },
];

const DESKTOP: WidgetTemplate[] = [
  {
    instanceId: 'greeting-1',
    widgetTypeId: 'core.greeting',
    bounds: pct(0, 8, 34, 10),
    zIndex: 20,
    emphasis: 'highlight',
  },
  {
    instanceId: 'clock-1',
    widgetTypeId: 'core.clock',
    bounds: pct(0, 18, 34, 26),
    zIndex: 20,
    emphasis: 'highlight',
  },
  {
    instanceId: 'next-event-1',
    widgetTypeId: 'core.next-event',
    bounds: pct(34, 12, 34, 28),
    zIndex: 15,
    emphasis: 'highlight',
  },
  {
    instanceId: 'environment-1',
    widgetTypeId: 'core.environment',
    bounds: pct(68, 12, 32, 18),
    zIndex: 12,
    emphasis: 'highlight',
  },
  {
    instanceId: 'today-summary-1',
    widgetTypeId: 'core.today-summary',
    bounds: pct(68, 32, 32, 12),
    zIndex: 10,
  },
  {
    instanceId: 'tasks-1',
    widgetTypeId: 'core.tasks',
    bounds: pct(68, 45, 32, 18),
    zIndex: 10,
  },
  {
    instanceId: 'reminders-1',
    widgetTypeId: 'core.reminders',
    bounds: pct(68, 64, 32, 10),
    zIndex: 10,
  },
  {
    instanceId: 'suggestion-1',
    widgetTypeId: 'core.suggestion',
    bounds: pct(34, 44, 32, 12),
    zIndex: 8,
  },
  {
    instanceId: 'rotating-1',
    widgetTypeId: 'core.rotating-info',
    bounds: pct(34, 58, 32, 8),
    zIndex: 5,
  },
  {
    instanceId: 'connectivity-1',
    widgetTypeId: 'core.connectivity',
    bounds: pct(0, 86, 20, 10),
    zIndex: 30,
  },
  {
    instanceId: 'voice-1',
    widgetTypeId: 'core.voice-state',
    bounds: pct(20, 86, 20, 10),
    zIndex: 30,
  },
  {
    instanceId: 'presence-1',
    widgetTypeId: 'core.presence',
    bounds: pct(40, 86, 20, 10),
    zIndex: 30,
  },
  {
    instanceId: 'device-1',
    widgetTypeId: 'core.device-status',
    bounds: pct(60, 86, 20, 10),
    zIndex: 30,
  },
  {
    instanceId: 'attention-1',
    widgetTypeId: 'core.attention',
    bounds: pct(0, 0, 100, 100),
    zIndex: 50,
    emphasis: 'critical',
  },
];

const TABLET_PORTRAIT: WidgetTemplate[] = [
  {
    instanceId: 'greeting-1',
    widgetTypeId: 'core.greeting',
    bounds: pct(0, 5, 100, 8),
    zIndex: 20,
    emphasis: 'highlight',
  },
  {
    instanceId: 'clock-1',
    widgetTypeId: 'core.clock',
    bounds: pct(0, 13, 100, 18),
    zIndex: 20,
    emphasis: 'highlight',
  },
  {
    instanceId: 'next-event-1',
    widgetTypeId: 'core.next-event',
    bounds: pct(0, 32, 100, 12),
    zIndex: 15,
    emphasis: 'highlight',
  },
  {
    instanceId: 'environment-1',
    widgetTypeId: 'core.environment',
    bounds: pct(0, 45, 100, 10),
    zIndex: 12,
    emphasis: 'highlight',
  },
  {
    instanceId: 'today-summary-1',
    widgetTypeId: 'core.today-summary',
    bounds: pct(0, 56, 100, 8),
    zIndex: 10,
  },
  {
    instanceId: 'tasks-1',
    widgetTypeId: 'core.tasks',
    bounds: pct(0, 65, 100, 12),
    zIndex: 10,
  },
  {
    instanceId: 'reminders-1',
    widgetTypeId: 'core.reminders',
    bounds: pct(0, 78, 50, 8),
    zIndex: 8,
  },
  {
    instanceId: 'suggestion-1',
    widgetTypeId: 'core.suggestion',
    bounds: pct(50, 78, 50, 8),
    zIndex: 8,
  },
  {
    instanceId: 'connectivity-1',
    widgetTypeId: 'core.connectivity',
    bounds: pct(0, 89, 33, 8),
    zIndex: 30,
  },
  {
    instanceId: 'voice-1',
    widgetTypeId: 'core.voice-state',
    bounds: pct(33, 89, 34, 8),
    zIndex: 30,
  },
  {
    instanceId: 'presence-1',
    widgetTypeId: 'core.presence',
    bounds: pct(67, 89, 33, 8),
    zIndex: 30,
  },
  {
    instanceId: 'attention-1',
    widgetTypeId: 'core.attention',
    bounds: pct(0, 0, 100, 100),
    zIndex: 50,
    emphasis: 'critical',
  },
];

const TABLET_LANDSCAPE: WidgetTemplate[] = DESKTOP;

const PHONE: WidgetTemplate[] = [
  {
    instanceId: 'greeting-1',
    widgetTypeId: 'core.greeting',
    bounds: pct(0, 5, 100, 8),
    zIndex: 20,
    emphasis: 'highlight',
  },
  {
    instanceId: 'clock-1',
    widgetTypeId: 'core.clock',
    bounds: pct(0, 13, 100, 18),
    zIndex: 20,
    emphasis: 'highlight',
  },
  {
    instanceId: 'next-event-1',
    widgetTypeId: 'core.next-event',
    bounds: pct(0, 32, 100, 12),
    zIndex: 15,
    emphasis: 'highlight',
  },
  {
    instanceId: 'environment-1',
    widgetTypeId: 'core.environment',
    bounds: pct(0, 45, 100, 11),
    zIndex: 12,
    emphasis: 'highlight',
    profiles: ['phone'],
  },
  {
    instanceId: 'tasks-1',
    widgetTypeId: 'core.tasks',
    bounds: pct(0, 57, 100, 14),
    zIndex: 10,
  },
  {
    instanceId: 'suggestion-1',
    widgetTypeId: 'core.suggestion',
    bounds: pct(0, 72, 100, 7),
    zIndex: 8,
  },
  {
    instanceId: 'rotating-1',
    widgetTypeId: 'core.rotating-info',
    bounds: pct(0, 80, 100, 6),
    zIndex: 5,
    profiles: ['phone'],
  },
  {
    instanceId: 'voice-1',
    widgetTypeId: 'core.voice-state',
    bounds: pct(0, 88, 50, 9),
    zIndex: 30,
  },
  {
    instanceId: 'connectivity-1',
    widgetTypeId: 'core.connectivity',
    bounds: pct(50, 88, 50, 9),
    zIndex: 30,
  },
  {
    instanceId: 'attention-1',
    widgetTypeId: 'core.attention',
    bounds: pct(0, 0, 100, 100),
    zIndex: 50,
    emphasis: 'critical',
  },
];

const LAYOUTS: Record<WorkspaceProfileId, WidgetTemplate[]> = {
  'portrait-monitor': PORTRAIT_MONITOR,
  desktop: DESKTOP,
  'tablet-portrait': TABLET_PORTRAIT,
  'tablet-landscape': TABLET_LANDSCAPE,
  phone: PHONE,
};

/** Generate a profile-aware WorkspaceFrame for the adaptive layout engine fixture. */
export function generateAdaptiveWorkspaceFrame(
  profileId: WorkspaceProfileId,
  displayIntent: DisplayIntent = 'desktop',
): WorkspaceFrame {
  const templates = LAYOUTS[profileId];
  const widgets = templates
    .map((template) => widget(template, profileId))
    .filter((placed): placed is PlacedWidget => placed !== null);

  const deviceProfile: DeviceProfileId =
    displayIntent === 'wall'
      ? 'raspberry-pi'
      : profileId === 'portrait-monitor'
        ? 'vertical-display'
        : profileId === 'phone'
          ? 'phone'
          : 'desktop';

  return {
    frameId: `frame-mission-control-${profileId}-${displayIntent}`,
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
    deviceProfile,
    surfaces: [
      {
        id: 'primary',
        bounds: pct(0, 0, 100, 100),
      },
      {
        id: 'ambient',
        bounds: pct(0, 84, 100, 16),
      },
    ],
    widgets,
    animations: {
      widgets: widgets.map((placed, index) => ({
        instanceId: placed.instanceId,
        type: 'enter' as const,
        durationMs: 700 + index * 40,
      })),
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
}

/** Portrait-first default frame (backward compatible export). */
export const defaultWorkspaceFrame = generateAdaptiveWorkspaceFrame('portrait-monitor');
