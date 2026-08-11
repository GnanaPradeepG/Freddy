import { AmbientCluster, AmbientEntrance, AmbientSurface } from '@jarvis/ui';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

import { useWorkspaceContext } from '../runtime';

export function EnvironmentWidget({ instanceId }: WorkspaceWidgetProps) {
  const { weather, room } = useWorkspaceContext();

  return (
    <AmbientEntrance delayMs={460}>
      <AmbientSurface
        align="start"
        padding="region"
        testId={`environment-widget-${instanceId}`}
        variant="bare"
      >
        <div className="flex h-full w-full flex-col justify-center gap-8">
          <AmbientCluster
            detail={weather.condition}
            label="Outdoor"
            value={weather.temperature}
          />
          <AmbientCluster
            label="Room"
            value={`${room.temperature} · ${room.humidity}`}
          />
        </div>
      </AmbientSurface>
    </AmbientEntrance>
  );
}
