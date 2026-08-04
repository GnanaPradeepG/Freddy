import { internetStatusLabel } from '@jarvis/core';
import { AmbientEntrance, ListeningIndicator, StatusBar } from '@jarvis/ui';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

import { useWorkspaceContext } from '../runtime';

export function StatusBarWidget({ config: _config, instanceId }: WorkspaceWidgetProps) {
  const { internetStatus, weather, listeningState } = useWorkspaceContext();

  return (
    <AmbientEntrance delayMs={620} durationMs={1000}>
      <StatusBar
        items={[
          {
            label: 'Internet',
            value: internetStatusLabel(internetStatus),
            tone: internetStatus === 'online' ? 'active' : 'muted',
          },
          {
            label: 'Temperature',
            value: weather.temperature,
            tone: 'muted',
          },
        ]}
        testId={`status-bar-widget-${instanceId}`}
      >
        <ListeningIndicator
          state={listeningState}
          testId={`listening-indicator-${instanceId}`}
        />
      </StatusBar>
    </AmbientEntrance>
  );
}
