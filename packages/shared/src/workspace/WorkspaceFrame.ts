/** Device profile identifiers supported by the Workspace Engine. */
export type DeviceProfileId =
  | 'phone'
  | 'tablet'
  | 'desktop'
  | 'vertical-display'
  | 'smart-display'
  | 'raspberry-pi'
  | 'smart-mirror'
  | 'television'
  | 'xr-headset';

/** Unit for spatial bounds emitted by the Layout Engine. */
export type BoundsUnit = 'percent' | 'px';

/** Spatial bounds assigned to a placed widget. */
export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
  unit: BoundsUnit;
}

/** Widget visibility state decided by the Priority Engine. */
export type WidgetVisibility = 'visible' | 'collapsed' | 'hidden';

/** Visual emphasis level for a placed widget. */
export type WidgetEmphasis = 'normal' | 'highlight' | 'critical';

/** Transition specification for widget motion (planned by Layout Engine). */
export interface TransitionSpec {
  type: 'enter' | 'exit' | 'update';
  durationMs: number;
}

/** A widget resolved to a position inside a WorkspaceFrame. */
export interface PlacedWidget {
  instanceId: string;
  widgetTypeId: string;
  bounds: Bounds;
  zIndex: number;
  visibility: WidgetVisibility;
  emphasis: WidgetEmphasis;
  transition?: TransitionSpec;
  config: Record<string, unknown>;
}

/** Context definition snapshot included in a frame. */
export interface ContextDefinition {
  id: string;
  name: string;
  priority: number;
}

/** Active context produced by the Context Engine. */
export interface ActiveContext {
  primary: ContextDefinition;
  secondary: ContextDefinition[];
  confidence: number;
  activatedBy: string;
}

/** Surface identifiers used by the Layout Engine. */
export type SurfaceId = 'primary' | 'secondary' | 'ambient' | 'overlay' | 'float';

/** Layout metadata for a surface tier. */
export interface SurfaceLayout {
  id: SurfaceId;
  bounds: Bounds;
}

/** Per-widget animation instructions. */
export interface WidgetTransition {
  instanceId: string;
  type: 'enter' | 'exit' | 'update';
  durationMs: number;
}

/** Animation plan attached to a WorkspaceFrame. */
export interface AnimationPlan {
  widgets: WidgetTransition[];
  global: {
    durationMs: number;
    easing: string;
    reducedMotion: boolean;
  };
}

/** Assistant presence state for overlay rendering. */
export interface AssistantPresence {
  visible: boolean;
  state: 'idle' | 'listening' | 'speaking';
}

/** Complete generated interface snapshot for a single moment in time. */
export interface WorkspaceFrame {
  frameId: string;
  timestamp: string;
  context: ActiveContext;
  deviceProfile: DeviceProfileId;
  surfaces: SurfaceLayout[];
  widgets: PlacedWidget[];
  animations: AnimationPlan;
  assistant: AssistantPresence;
  metadata: {
    generatedBy: 'workspace-engine';
    aiInfluence: number;
    fallbackMode: boolean;
  };
}
