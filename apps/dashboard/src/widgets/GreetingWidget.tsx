import {
  AmbientEntrance,
  AmbientSurface,
  DisplayText,
  detectAmbientPeriod,
  greetingForPeriod,
  useAmbientState,
} from '@jarvis/ui';
import { useWorkspaceContext } from '@jarvis/context';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

interface GreetingConfig {
  name?: string;
}

export function GreetingWidget({ config, instanceId }: WorkspaceWidgetProps) {
  const { name } = config as GreetingConfig;
  const { now } = useWorkspaceContext();
  const { isTransitioning } = useAmbientState();

  const baseGreeting = greetingForPeriod(detectAmbientPeriod(now));
  const message =
    name && !baseGreeting.includes(name) ? `${baseGreeting}, ${name}` : baseGreeting;

  return (
    <AmbientEntrance delayMs={80}>
      <AmbientSurface
        align="start"
        padding="region"
        testId={`greeting-widget-${instanceId}`}
        variant="bare"
      >
        <DisplayText
          as="h1"
          {...(isTransitioning
            ? { className: 'opacity-80 transition-opacity duration-700' }
            : {})}
          size="hero"
        >
          {message}
        </DisplayText>
      </AmbientSurface>
    </AmbientEntrance>
  );
}
