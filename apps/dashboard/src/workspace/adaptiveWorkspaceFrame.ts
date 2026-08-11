import type { Bounds, PlacedWidget, WorkspaceFrame, WorkspaceProfileId } from '@jarvis/shared';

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
    bounds: pct(0, 3, 100, 9),
    zIndex: 20,
    emphasis: 'highlight',
  },
  {
    instanceId: 'clock-1',
    widgetTypeId: 'core.clock',
    bounds: pct(0, 12, 100, 16),
    zIndex: 20,
    emphasis: 'highlight',
  },
  {
    instanceId: 'next-event-1',
    widgetTypeId: 'core.next-event',
    bounds: pct(0, 28, 100, 14),
    zIndex: 15,
    emphasis: 'highlight',
  },
  {
    instanceId: 'today-summary-1',
    widgetTypeId: 'core.today-summary',
    bounds: pct(0, 42, 46, 10),
    zIndex: 10,
  },
  {
    instanceId: 'reminders-1',
    widgetTypeId: 'core.reminders',
    bounds: pct(48, 42, 52, 10),
    zIndex: 10,
  },
  {
    instanceId: 'tasks-1',
    widgetTypeId: 'core.tasks',
    bounds: pct(0, 52, 100, 14),
    zIndex: 10,
  },
  {
    instanceId: 'environment-1',
    widgetTypeId: 'core.environment',
    bounds: pct(0, 66, 48, 12),
    zIndex: 8,
  },
  {
    instanceId: 'suggestion-1',
    widgetTypeId: 'core.suggestion',
    bounds: pct(50, 66, 50, 12),
    zIndex: 8,
  },
  {
    instanceId: 'rotating-1',
    widgetTypeId: 'core.rotating-info',
    bounds: pct(0, 78, 100, 7),
    zIndex: 5,
  },
  {
    instanceId: 'connectivity-1',
    widgetTypeId: 'core.connectivity',
    bounds: pct(0, 86, 25, 9),
    zIndex: 30,
  },
  {
    instanceId: 'voice-1',
    widgetTypeId: 'core.voice-state',
    bounds: pct(25, 86, 25, 9),
    zIndex: 30,
  },
  {
    instanceId: 'presence-1',
    widgetTypeId: 'core.presence',
    bounds: pct(50, 86, 25, 9),
    zIndex: 30,
  },
  {
    instanceId: 'device-1',
    widgetTypeId: 'core.device-status',
    bounds: pct(75, 86, 25, 9),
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
    bounds: pct(0, 6, 32, 12),
    zIndex: 20,
    emphasis: 'highlight',
  },
  {
    instanceId: 'clock-1',
    widgetTypeId: 'core.clock',
    bounds: pct(0, 18, 32, 22),
    zIndex: 20,
    emphasis: 'highlight',
  },
  {
    instanceId: 'next-event-1',
    widgetTypeId: 'core.next-event',
    bounds: pct(32, 10, 36, 32),
    zIndex: 15,
    emphasis: 'highlight',
  },
  {
    instanceId: 'today-summary-1',
    widgetTypeId: 'core.today-summary',
    bounds: pct(70, 8, 30, 12),
    zIndex: 10,
  },
  {
    instanceId: 'tasks-1',
    widgetTypeId: 'core.tasks',
    bounds: pct(70, 20, 30, 22),
    zIndex: 10,
  },
  {
    instanceId: 'reminders-1',
    widgetTypeId: 'core.reminders',
    bounds: pct(70, 42, 30, 10),
    zIndex: 10,
  },
  {
    instanceId: 'environment-1',
    widgetTypeId: 'core.environment',
    bounds: pct(70, 52, 30, 14),
    zIndex: 8,
  },
  {
    instanceId: 'suggestion-1',
    widgetTypeId: 'core.suggestion',
    bounds: pct(32, 44, 36, 10),
    zIndex: 8,
  },
  {
    instanceId: 'rotating-1',
    widgetTypeId: 'core.rotating-info',
    bounds: pct(32, 56, 36, 8),
    zIndex: 5,
  },
  {
    instanceId: 'connectivity-1',
    widgetTypeId: 'core.connectivity',
    bounds: pct(0, 84, 20, 12),
    zIndex: 30,
  },
  {
    instanceId: 'voice-1',
    widgetTypeId: 'core.voice-state',
    bounds: pct(20, 84, 20, 12),
    zIndex: 30,
  },
  {
    instanceId: 'presence-1',
    widgetTypeId: 'core.presence',
    bounds: pct(40, 84, 20, 12),
    zIndex: 30,
  },
  {
    instanceId: 'device-1',
    widgetTypeId: 'core.device-status',
    bounds: pct(60, 84, 20, 12),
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
    bounds: pct(0, 4, 100, 8),
    zIndex: 20,
    emphasis: 'highlight',
  },
  {
    instanceId: 'clock-1',
    widgetTypeId: 'core.clock',
    bounds: pct(0, 12, 100, 14),
    zIndex: 20,
    emphasis: 'highlight',
  },
  {
    instanceId: 'next-event-1',
    widgetTypeId: 'core.next-event',
    bounds: pct(0, 26, 100, 13),
    zIndex: 15,
    emphasis: 'highlight',
  },
  {
    instanceId: 'today-summary-1',
    widgetTypeId: 'core.today-summary',
    bounds: pct(0, 40, 100, 9),
    zIndex: 10,
  },
  {
    instanceId: 'tasks-1',
    widgetTypeId: 'core.tasks',
    bounds: pct(0, 49, 100, 14),
    zIndex: 10,
  },
  {
    instanceId: 'environment-1',
    widgetTypeId: 'core.environment',
    bounds: pct(0, 63, 50, 11),
    zIndex: 8,
  },
  {
    instanceId: 'reminders-1',
    widgetTypeId: 'core.reminders',
    bounds: pct(50, 63, 50, 11),
    zIndex: 8,
  },
  {
    instanceId: 'suggestion-1',
    widgetTypeId: 'core.suggestion',
    bounds: pct(0, 74, 100, 8),
    zIndex: 8,
  },
  {
    instanceId: 'rotating-1',
    widgetTypeId: 'core.rotating-info',
    bounds: pct(0, 82, 100, 6),
    zIndex: 5,
    profiles: ['tablet-portrait'],
  },
  {
    instanceId: 'connectivity-1',
    widgetTypeId: 'core.connectivity',
    bounds: pct(0, 88, 33, 9),
    zIndex: 30,
  },
  {
    instanceId: 'voice-1',
    widgetTypeId: 'core.voice-state',
    bounds: pct(33, 88, 34, 9),
    zIndex: 30,
  },
  {
    instanceId: 'presence-1',
    widgetTypeId: 'core.presence',
    bounds: pct(67, 88, 33, 9),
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
    bounds: pct(0, 4, 100, 8),
    zIndex: 20,
    emphasis: 'highlight',
  },
  {
    instanceId: 'clock-1',
    widgetTypeId: 'core.clock',
    bounds: pct(0, 12, 100, 14),
    zIndex: 20,
    emphasis: 'highlight',
  },
  {
    instanceId: 'next-event-1',
    widgetTypeId: 'core.next-event',
    bounds: pct(0, 26, 100, 14),
    zIndex: 15,
    emphasis: 'highlight',
  },
  {
    instanceId: 'tasks-1',
    widgetTypeId: 'core.tasks',
    bounds: pct(0, 40, 100, 18),
    zIndex: 10,
  },
  {
    instanceId: 'environment-1',
    widgetTypeId: 'core.environment',
    bounds: pct(0, 58, 100, 11),
    zIndex: 8,
    profiles: ['phone'],
  },
  {
    instanceId: 'suggestion-1',
    widgetTypeId: 'core.suggestion',
    bounds: pct(0, 69, 100, 8),
    zIndex: 8,
  },
  {
    instanceId: 'rotating-1',
    widgetTypeId: 'core.rotating-info',
    bounds: pct(0, 77, 100, 7),
    zIndex: 5,
    profiles: ['phone'],
  },
  {
    instanceId: 'voice-1',
    widgetTypeId: 'core.voice-state',
    bounds: pct(0, 86, 50, 10),
    zIndex: 30,
  },
  {
    instanceId: 'connectivity-1',
    widgetTypeId: 'core.connectivity',
    bounds: pct(50, 86, 50, 10),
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
): WorkspaceFrame {
  const templates = LAYOUTS[profileId];
  const widgets = templates
    .map((template) => widget(template, profileId))
    .filter((placed): placed is PlacedWidget => placed !== null);

  return {
    frameId: `frame-mission-control-${profileId}`,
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
    deviceProfile:
      profileId === 'portrait-monitor' ? 'vertical-display' : profileId === 'phone' ? 'phone' : 'desktop',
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
