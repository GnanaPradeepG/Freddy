import {
  formatEventDuration,
  formatEventTime,
  getNextEvent,
} from '@jarvis/core';
import {
  AmbientCluster,
  AmbientEntrance,
  AmbientSurface,
  DisplayText,
} from '@jarvis/ui';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

import { useWorkspaceContext } from '../runtime';

export function NextEventWidget({ instanceId }: WorkspaceWidgetProps) {
  const context = useWorkspaceContext();
  const nextEvent = getNextEvent(context.upcomingEvents, context.now);

  if (!nextEvent) {
    return (
      <AmbientEntrance delayMs={280}>
        <AmbientSurface
          align="start"
          padding="none"
          testId={`next-event-widget-${instanceId}`}
          variant="bare"
        >
          <AmbientCluster
            detail="Your schedule is clear."
            label="Next"
            value="Nothing upcoming"
            valueSize="title"
          />
        </AmbientSurface>
      </AmbientEntrance>
    );
  }

  const startTime = formatEventTime(nextEvent.startsAt);
  const duration = formatEventDuration(nextEvent);
  const where = nextEvent.platform ?? nextEvent.location;
  const meta = [where, duration].filter(Boolean).join(' · ');

  return (
    <AmbientEntrance delayMs={280}>
      <AmbientSurface
        align="start"
        className="!h-auto !min-h-0"
        padding="none"
        testId={`next-event-widget-${instanceId}`}
        variant="bare"
      >
        <AmbientCluster
          className="gap-[clamp(0.5rem,1.5vh,1rem)]"
          detail={
            <span className="flex flex-col gap-[clamp(0.35rem,1vh,0.75rem)]">
              <DisplayText as="span" family="data" size="body" tone="primary">
                {startTime}
              </DisplayText>
              {meta ? (
                <DisplayText as="span" size="quiet" tone="secondary">
                  {meta}
                </DisplayText>
              ) : null}
            </span>
          }
          emphasis="highlight"
          label="Next"
          value={nextEvent.title}
          valueSize="title"
        />
      </AmbientSurface>
    </AmbientEntrance>
  );
}
