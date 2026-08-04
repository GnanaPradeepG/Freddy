import { deriveFocusLabel } from '@jarvis/core';
import {
  AmbientEntrance,
  AmbientSurface,
  BreathingPresence,
} from '@jarvis/ui';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

import { useWorkspaceContext } from '../runtime';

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
