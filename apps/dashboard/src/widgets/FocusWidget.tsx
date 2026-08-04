import {
  AmbientEntrance,
  AmbientSurface,
  BreathingPresence,
} from '@jarvis/ui';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

interface FocusConfig {
  label?: string;
}

/** Large empty breathing area — reserved for future AI conversation. */
export function FocusWidget({ config, instanceId }: WorkspaceWidgetProps) {
  const { label = 'Focus space' } = config as FocusConfig;

  return (
    <AmbientEntrance delayMs={480} durationMs={1100}>
      <AmbientSurface
        align="center"
        padding="none"
        testId={`focus-widget-${instanceId}`}
        variant="bare"
      >
        <BreathingPresence label={label} />
      </AmbientSurface>
    </AmbientEntrance>
  );
}
