import type { ComponentType } from 'react';

import type { WidgetRegistry, WorkspaceFrame, WorkspaceWidgetProps } from '@jarvis/shared';
import { boundsToStyle, getRenderableWidgets, toWidgetProps } from '@jarvis/shared';

import { cn } from '../lib/utils.js';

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
      className={cn('relative h-full min-h-screen w-full', className)}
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
              widget.emphasis === 'highlight' && 'ring-1 ring-white/20',
              widget.emphasis === 'critical' && 'ring-2 ring-amber-400/40',
              widget.visibility === 'collapsed' && 'opacity-70',
            )}
            data-instance-id={widget.instanceId}
            data-widget-type={widget.widgetTypeId}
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
