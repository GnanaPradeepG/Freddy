export { cn } from './lib/utils.js';

export {
  AmbientCluster,
  AmbientEntrance,
  AmbientLabel,
  AmbientSurface,
  BreathingPresence,
  DisplayText,
  ListeningIndicator,
  StatBlock,
  StatusBar,
  StatusItem,
  StatusMessage,
} from './ambient/index.js';

export type {
  AmbientClusterProps,
  AmbientEntranceProps,
  AmbientLabelProps,
  AmbientSurfaceProps,
  BreathingPresenceProps,
  DisplayTextProps,
  ListeningIndicatorProps,
  StatusBarProps,
  StatusItemProps,
  StatusMessageProps,
  StatusTone,
} from './ambient/index.js';

export {
  AmbientStateProvider,
  detectAmbientPeriod,
  greetingForPeriod,
  listeningLabel,
  resolveAmbientState,
  useAmbientState,
} from './ambient-state/index.js';

export type {
  AmbientPeriod,
  AmbientState,
  AmbientStateContextValue,
  AmbientStateOverrides,
  AmbientStateProviderProps,
  AmbientTheme,
  AnimationIntensity,
  ListeningState,
} from './ambient-state/index.js';

export { Workspace } from './workspace/Workspace.js';
export type { WorkspaceProps } from './workspace/Workspace.js';

export { WorkspaceRenderer } from './workspace/WorkspaceRenderer.js';
export type {
  ReactWidgetComponent,
  ReactWidgetRegistry,
  WorkspaceRendererProps,
} from './workspace/WorkspaceRenderer.js';

export {
  DEFAULT_WORKSPACE_PROFILE_ID,
  WORKSPACE_PROFILES,
  WorkspaceProfileProvider,
  detectWorkspaceProfile,
  deviceProfileHint,
  getWorkspaceProfile,
  profileToCssVars,
  resolveTabletHint,
  resolveWorkspaceProfile,
} from './profile/index.js';

export type {
  ResolveProfileOptions,
  WorkspaceProfileContextValue,
  WorkspaceProfileProviderProps,
} from './profile/index.js';

export {
  useAdaptiveSpacing,
  useAdaptiveTypography,
  useWorkspaceProfile,
  typographySizeClass,
} from './hooks/index.js';

export type {
  AdaptiveSpacingTokens,
  AdaptiveTypographyTokens,
  DisplayTextSize,
  WorkspaceProfileHookResult,
} from './hooks/index.js';
