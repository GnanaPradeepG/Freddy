import { voiceStateClusterLabel, voiceStateLabel } from '@jarvis/core';
import { AmbientCluster, AmbientEntrance, AmbientSurface } from '@jarvis/ui';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

import { useWorkspaceContext } from '../runtime';

export function VoiceStateWidget({ instanceId }: WorkspaceWidgetProps) {
  const { listeningState } = useWorkspaceContext();
  const isActive = listeningState !== 'idle';

  return (
    <AmbientEntrance delayMs={560}>
      <AmbientSurface
        align="start"
        padding="region"
        testId={`voice-state-widget-${instanceId}`}
        variant="bare"
      >
        <AmbientCluster
          emphasis={isActive ? 'highlight' : 'normal'}
          label={voiceStateClusterLabel(listeningState)}
          value={voiceStateLabel(listeningState)}
          valueSize="quiet"
        />
      </AmbientSurface>
    </AmbientEntrance>
  );
}
