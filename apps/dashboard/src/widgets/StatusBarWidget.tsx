import { AmbientEntrance, StatusBar } from '@jarvis/ui';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

interface StatusBarConfig {
  internet?: string;
  listening?: string;
  temperature?: string;
}

export function StatusBarWidget({ config, instanceId }: WorkspaceWidgetProps) {
  const {
    internet = 'Online',
    listening = 'Idle',
    temperature = '22°',
  } = config as StatusBarConfig;

  return (
    <AmbientEntrance delayMs={620} durationMs={1000}>
      <StatusBar
        items={[
          { label: 'Internet', value: internet, tone: 'active' },
          { label: 'Listening', value: listening, tone: 'idle' },
          { label: 'Temperature', value: temperature, tone: 'muted' },
        ]}
        testId={`status-bar-widget-${instanceId}`}
      />
    </AmbientEntrance>
  );
}
