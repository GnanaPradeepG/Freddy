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

export type { DisplayIntent, DisplayTier } from './DisplayIntent.js';
export {
  DEFAULT_CAROUSEL_PRIMARY_INTERVAL_MS,
  DISPLAY_INTENTS,
} from './DisplayIntent.js';

export type { WorkspaceWidgetProps } from './WorkspaceWidget.js';

export type {
  AmbientThemeId,
  AnimationIntensity,
  AttentionFocus,
  CalendarEvent,
  ConnectivityInfo,
  DeviceHealth,
  DeviceIdentity,
  DeviceInfo,
  InternetStatus,
  ListeningState,
  PeriodOfDay,
  PresenceState,
  Reminder,
  ReminderSummary,
  RoomEnvironment,
  RotatingInfoCategory,
  RotatingInfoItem,
  Task,
  TodaySummary,
  WeatherSnapshot,
  WorkspaceAttentionMode,
  WorkspaceContext,
} from './WorkspaceContext.js';

export {
  boundsToStyle,
  getRenderableWidgets,
  toWidgetProps,
} from './WorkspaceRenderer.js';

export type { WidgetRegistry } from './WorkspaceRenderer.js';
