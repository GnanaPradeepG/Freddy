import {
  AmbientEntrance,
  AmbientSurface,
  DisplayText,
} from '@jarvis/ui';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

interface ContextConfig {
  message?: string;
}

export function ContextWidget({ config, instanceId }: WorkspaceWidgetProps) {
  const { message = 'Nothing important right now.' } = config as ContextConfig;

  return (
    <AmbientEntrance delayMs={360}>
      <AmbientSurface
        align="start"
        padding="region"
        testId={`context-widget-${instanceId}`}
        variant="bare"
      >
        <DisplayText size="body" tone="secondary">
          {message}
        </DisplayText>
      </AmbientSurface>
    </AmbientEntrance>
  );
}
