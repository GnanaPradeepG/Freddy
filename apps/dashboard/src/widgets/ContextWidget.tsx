import { AmbientEntrance, AmbientSurface, DisplayText, useAmbientState } from '@jarvis/ui';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

import { useWorkspaceContext } from '../runtime';

interface ContextConfig {
  message?: string;
}

export function ContextWidget({ config, instanceId }: WorkspaceWidgetProps) {
  const { message } = config as ContextConfig;
  const context = useWorkspaceContext();
  const { isTransitioning } = useAmbientState();
  const text = message ?? context.statusMessage;

  return (
    <AmbientEntrance delayMs={360}>
      <AmbientSurface
        align="start"
        padding="region"
        testId={`context-widget-${instanceId}`}
        variant="bare"
      >
        <DisplayText
          as="p"
          className={
            isTransitioning
              ? 'opacity-70 transition-opacity duration-700 ease-out'
              : 'opacity-100 transition-opacity duration-700 ease-out'
          }
          data-testid={`status-message-${instanceId}`}
          size="body"
          tone="secondary"
        >
          {text}
        </DisplayText>
      </AmbientSurface>
    </AmbientEntrance>
  );
}
