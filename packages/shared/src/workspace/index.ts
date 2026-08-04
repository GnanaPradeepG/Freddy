export type {
  ActiveContext,
  AnimationPlan,
  AssistantPresence,
  Bounds,
  BoundsUnit,
  ContextDefinition,
  DeviceProfileId,
  PlacedWidget,
  SurfaceId,
  SurfaceLayout,
  TransitionSpec,
  WidgetEmphasis,
  WidgetTransition,
  WidgetVisibility,
  WorkspaceFrame,
} from './WorkspaceFrame.js';

export type {
  AnimationScale,
  SpacingScale,
  TypographyScale,
  ViewportMetrics,
  WidgetSizingHints,
  WorkspaceDensity,
  WorkspaceProfile,
  WorkspaceProfileId,
} from './WorkspaceProfile.js';

export type { WorkspaceWidgetProps } from './WorkspaceWidget.js';

export type {
  AmbientThemeId,
  AnimationIntensity,
  CalendarEvent,
  DeviceHealth,
  DeviceInfo,
  InternetStatus,
  ListeningState,
  PeriodOfDay,
  Reminder,
  WeatherSnapshot,
  WorkspaceContext,
} from './WorkspaceContext.js';

export {
  boundsToStyle,
  getRenderableWidgets,
  toWidgetProps,
} from './WorkspaceRenderer.js';

export type { WidgetRegistry } from './WorkspaceRenderer.js';
