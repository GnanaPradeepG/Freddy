import {
  AmbientEntrance,
  AmbientSurface,
  BreathingPresence,
} from '@jarvis/ui';
import { deriveFocusLabel, useWorkspaceContext } from '@jarvis/context';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

interface FocusConfig {
  label?: string;
}

/** Large empty breathing area — reserved for future AI conversation. */
export function FocusWidget({ config, instanceId }: WorkspaceWidgetProps) {
  const { label } = config as FocusConfig;
  const context = useWorkspaceContext();
  const focusLabel = label ?? deriveFocusLabel(context);

  return (
    <AmbientEntrance delayMs={480} durationMs={1100}>
      <AmbientSurface
        align="center"
        padding="none"
        testId={`focus-widget-${instanceId}`}
        variant="bare"
      >
        <BreathingPresence label={focusLabel} />
      </AmbientSurface>
    </AmbientEntrance>
  );
}
