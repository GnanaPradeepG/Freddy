import {
  AmbientEntrance,
  AmbientLabel,
  AmbientSurface,
  DisplayText,
} from '@jarvis/ui';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

import { useWorkspaceContext } from '../runtime';

export function EnvironmentWidget({ instanceId }: WorkspaceWidgetProps) {
  const { weather, room } = useWorkspaceContext();

  return (
    <AmbientEntrance delayMs={460}>
      <AmbientSurface
        align="start"
        className="!h-auto !min-h-0"
        padding="none"
        testId={`environment-widget-${instanceId}`}
        variant="bare"
      >
        <div className="flex w-full min-w-0 flex-col gap-[clamp(1.25rem,3vh,2.5rem)]">
          <div className="flex min-w-0 flex-col gap-2">
            <AmbientLabel>Outdoor{weather.location ? ` · ${weather.location}` : ''}</AmbientLabel>
            <DisplayText
              as="div"
              className="text-[length:min(var(--type-title),max(8cqw,7cqh))]"
              family="data"
              size="title"
              tone="primary"
            >
              {weather.temperature}
            </DisplayText>
            <DisplayText as="div" className="text-pretty" size="body" tone="secondary">
              {weather.condition}
            </DisplayText>
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <AmbientLabel>Room</AmbientLabel>
            <DisplayText
              as="div"
              className="text-[length:min(var(--type-body),max(6cqw,5cqh))]"
              family="data"
              size="body"
              tone="primary"
            >
              {room.temperature}
            </DisplayText>
            <DisplayText as="div" size="quiet" tone="secondary">
              {room.humidity}
            </DisplayText>
          </div>
        </div>
      </AmbientSurface>
    </AmbientEntrance>
  );
}
