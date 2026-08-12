import type { ComponentType } from 'react';

import type { WidgetRegistry, WorkspaceFrame, WorkspaceWidgetProps } from '@jarvis/shared';
import { boundsToStyle, getRenderableWidgets, toWidgetProps } from '@jarvis/shared';

import { cn } from '../lib/utils.js';
import { getWidgetDisplayTier } from './displayTiers.js';

export type ReactWidgetComponent = ComponentType<WorkspaceWidgetProps>;

export type ReactWidgetRegistry = WidgetRegistry<ReactWidgetComponent>;

export interface WorkspaceRendererProps {
  frame: WorkspaceFrame;
  registry: ReactWidgetRegistry;
  className?: string;
}

/** Renders widgets dynamically from a WorkspaceFrame using a widget registry. */
export function WorkspaceRenderer({ frame, registry, className }: WorkspaceRendererProps) {
  const widgets = getRenderableWidgets(frame);

  return (
    <section
      className={cn('relative h-full w-full', className)}
      data-frame-id={frame.frameId}
      data-testid="workspace-renderer"
    >
      {widgets.map((widget) => {
        const Component = registry.resolve(widget.widgetTypeId);

        if (!Component) {
          return null;
        }

        const style = boundsToStyle(widget.bounds);

        return (
          <div
            key={widget.instanceId}
            className={cn(
              'absolute',
              widget.visibility === 'collapsed' && 'opacity-50',
              getWidgetDisplayTier(widget) === 3 && 'opacity-80',
            )}
            data-display-tier={getWidgetDisplayTier(widget) ?? undefined}
            data-instance-id={widget.instanceId}
            data-widget-type={widget.widgetTypeId}
            data-emphasis={widget.emphasis}
            style={{
              left: style.left,
              top: style.top,
              width: style.width,
              height: style.height,
              zIndex: widget.zIndex,
            }}
          >
            <Component {...toWidgetProps(widget)} />
          </div>
        );
      })}
    </section>
  );
}
