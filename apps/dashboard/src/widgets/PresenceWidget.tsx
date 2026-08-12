import { AmbientCluster, AmbientEntrance, AmbientSurface } from '@jarvis/ui';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

import { useWorkspaceContext } from '../runtime';

function presenceLabel(presence: string): string {
  switch (presence) {
    case 'home':
      return 'Home';
    case 'away':
      return 'Away';
    case 'detected':
      return 'Detected';
    default:
      return presence;
  }
}

export function PresenceWidget({ instanceId }: WorkspaceWidgetProps) {
  const { presence } = useWorkspaceContext();

  return (
    <AmbientEntrance delayMs={580}>
      <AmbientSurface
        align="start"
        padding="region"
        testId={`presence-widget-${instanceId}`}
        variant="bare"
      >
        <AmbientCluster
          emphasis="normal"
          label="Presence"
          value={presenceLabel(presence)}
          valueSize="quiet"
        />
      </AmbientSurface>
    </AmbientEntrance>
  );
}
