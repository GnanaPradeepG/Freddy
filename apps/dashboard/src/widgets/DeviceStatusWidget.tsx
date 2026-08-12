import { deviceHealthLabel } from '@jarvis/core';
import { AmbientCluster, AmbientEntrance, AmbientSurface } from '@jarvis/ui';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

import { useWorkspaceContext } from '../runtime';

export function DeviceStatusWidget({ instanceId }: WorkspaceWidgetProps) {
  const { device, deviceIdentity } = useWorkspaceContext();

  return (
    <AmbientEntrance delayMs={600}>
      <AmbientSurface
        align="start"
        padding="region"
        testId={`device-status-widget-${instanceId}`}
        variant="bare"
      >
        <AmbientCluster
          detail={deviceIdentity.platform}
          emphasis="normal"
          label={deviceIdentity.name}
          value={deviceHealthLabel(device.health)}
          valueSize="quiet"
        />
      </AmbientSurface>
    </AmbientEntrance>
  );
}
