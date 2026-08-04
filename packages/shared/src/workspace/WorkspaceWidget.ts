import type { Bounds, WidgetEmphasis, WidgetVisibility } from './WorkspaceFrame.js';

/** Props passed from WorkspaceFrame to every widget React component. */
export interface WorkspaceWidgetProps {
  instanceId: string;
  widgetTypeId: string;
  config: Record<string, unknown>;
  bounds: Bounds;
  emphasis: WidgetEmphasis;
  visibility: WidgetVisibility;
}
