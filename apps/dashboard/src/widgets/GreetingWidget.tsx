import {
  AmbientEntrance,
  AmbientSurface,
  DisplayText,
  greetingForPeriod,
  useAmbientState,
} from '@jarvis/ui';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

import { useWorkspaceContext } from '../runtime';

interface GreetingConfig {
  name?: string;
}

export function GreetingWidget({ config, instanceId }: WorkspaceWidgetProps) {
  const { name } = config as GreetingConfig;
  const context = useWorkspaceContext();
  const { periodOfDay } = context;
  const { isTransitioning } = useAmbientState();

  const baseGreeting = greetingForPeriod(periodOfDay);
  const displayName = name ?? context.userName;
  const message =
    displayName && !baseGreeting.includes(displayName)
      ? `${baseGreeting}, ${displayName}`
      : baseGreeting;

  return (
    <AmbientEntrance delayMs={80}>
      <AmbientSurface
        align="start"
        padding="none"
        testId={`greeting-widget-${instanceId}`}
        variant="bare"
      >
        <DisplayText
          as="h1"
          {...(isTransitioning
            ? { className: 'opacity-80 transition-opacity duration-700' }
            : {})}
          className="max-w-full text-[length:min(var(--type-hero),max(7cqw,6cqh))]"
          size="hero"
        >
          {message}
        </DisplayText>
      </AmbientSurface>
    </AmbientEntrance>
  );
}
