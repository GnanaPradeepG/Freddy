export { APP_NAME, API_VERSION, DEFAULT_API_PORT, DEFAULT_DASHBOARD_PORT } from './constants.js';
export type { HealthResponse } from './types/health.js';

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
  WorkspaceWidgetProps,
  WidgetRegistry,
} from './workspace/index.js';

export { boundsToStyle, getRenderableWidgets, toWidgetProps } from './workspace/index.js';
