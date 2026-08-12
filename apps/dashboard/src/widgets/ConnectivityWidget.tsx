import { AmbientCluster, AmbientEntrance, AmbientSurface } from '@jarvis/ui';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

import { useWorkspaceContext } from '../runtime';

export function ConnectivityWidget({ instanceId }: WorkspaceWidgetProps) {
  const { connectivity } = useWorkspaceContext();
  const isOnline = connectivity.status === 'online';

  return (
    <AmbientEntrance delayMs={520}>
      <AmbientSurface
        align="start"
        padding="region"
        testId={`connectivity-widget-${instanceId}`}
        variant="bare"
      >
        <AmbientCluster
          align="start"
          detail={
            isOnline && connectivity.latencyMs != null
              ? `${connectivity.latencyMs} ms`
              : undefined
          }
          emphasis="normal"
          label="Internet"
          value={
            isOnline
              ? 'Online'
              : connectivity.status === 'limited'
                ? 'Limited'
                : 'Offline'
          }
          valueSize="quiet"
        />
      </AmbientSurface>
    </AmbientEntrance>
  );
}
