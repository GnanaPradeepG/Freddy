import {
  AmbientEntrance,
  AmbientLabel,
  AmbientSurface,
  DisplayText,
} from '@jarvis/ui';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

interface PlaceholderConfig {
  title?: string;
  message?: string;
}

/** Generic ambient placeholder for future widget slots. */
export function PlaceholderWidget({ config, instanceId }: WorkspaceWidgetProps) {
  const { title = 'Placeholder', message = 'Reserved for future content.' } =
    config as PlaceholderConfig;

  return (
    <AmbientEntrance delayMs={300}>
      <AmbientSurface
        align="start"
        padding="region"
        testId={`placeholder-widget-${instanceId}`}
        variant="bare"
      >
        <AmbientLabel>{title}</AmbientLabel>
        <DisplayText className="mt-2" size="quiet" tone="secondary">
          {message}
        </DisplayText>
      </AmbientSurface>
    </AmbientEntrance>
  );
}
