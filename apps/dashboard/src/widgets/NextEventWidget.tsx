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
          padding="region"
          testId={`next-event-widget-${instanceId}`}
          variant="bare"
        >
          <AmbientCluster
            detail="Your schedule is clear."
            label="Next"
            value="Nothing upcoming"
          />
        </AmbientSurface>
      </AmbientEntrance>
    );
  }

  const startTime = formatEventTime(nextEvent.startsAt);
  const duration = formatEventDuration(nextEvent);
  const where = nextEvent.platform ?? nextEvent.location;
  const detail = [where, duration].filter(Boolean).join(' · ');

  return (
    <AmbientEntrance delayMs={280}>
      <AmbientSurface
        align="start"
        padding="region"
        testId={`next-event-widget-${instanceId}`}
        variant="bare"
      >
        <AmbientCluster
          detail={
            <span className="flex flex-col gap-1">
              <DisplayText as="span" family="data" size="title" tone="primary">
                {startTime}
              </DisplayText>
              {detail ? (
                <DisplayText as="span" size="body" tone="secondary">
                  {detail}
                </DisplayText>
              ) : null}
            </span>
          }
          emphasis="highlight"
          label="Next"
          value={nextEvent.title}
        />
      </AmbientSurface>
    </AmbientEntrance>
  );
}
