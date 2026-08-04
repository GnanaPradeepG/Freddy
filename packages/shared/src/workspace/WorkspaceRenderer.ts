import type { PlacedWidget, WorkspaceFrame } from './WorkspaceFrame.js';
import type { WorkspaceWidgetProps } from './WorkspaceWidget.js';

/** Registry contract for resolving widget type IDs to renderable components. */
export interface WidgetRegistry<TComponent = unknown> {
  resolve(widgetTypeId: string): TComponent | undefined;
}

/** Returns widgets that should be painted by the renderer. */
export function getRenderableWidgets(frame: WorkspaceFrame): PlacedWidget[] {
  return frame.widgets.filter((widget) => widget.visibility !== 'hidden');
}

/** Maps a placed widget entry to standardized widget props. */
export function toWidgetProps(widget: PlacedWidget): WorkspaceWidgetProps {
  return {
    instanceId: widget.instanceId,
    widgetTypeId: widget.widgetTypeId,
    config: widget.config,
    bounds: widget.bounds,
    emphasis: widget.emphasis,
    visibility: widget.visibility,
  };
}

/** Converts engine bounds into CSS positioning values. */
export function boundsToStyle(bounds: PlacedWidget['bounds']): {
  left: string;
  top: string;
  width: string;
  height: string;
} {
  const suffix = bounds.unit === 'percent' ? '%' : 'px';

  return {
    left: `${bounds.x}${suffix}`,
    top: `${bounds.y}${suffix}`,
    width: `${bounds.width}${suffix}`,
    height: `${bounds.height}${suffix}`,
  };
}
