import {
  AmbientEntrance,
  AmbientSurface,
  DisplayText,
} from '@jarvis/ui';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

interface GreetingConfig {
  name?: string;
}

function getGreeting(date: Date): string {
  const hour = date.getHours();

  if (hour < 12) {
    return 'Good Morning';
  }

  if (hour < 18) {
    return 'Good Afternoon';
  }

  return 'Good Evening';
}

export function GreetingWidget({ config, instanceId }: WorkspaceWidgetProps) {
  const { name } = config as GreetingConfig;
  const greeting = getGreeting(new Date());
  const message = name ? `${greeting}, ${name}` : greeting;

  return (
    <AmbientEntrance delayMs={80}>
      <AmbientSurface
        align="start"
        padding="region"
        testId={`greeting-widget-${instanceId}`}
        variant="bare"
      >
        <DisplayText as="h1" size="hero">
          {message}
        </DisplayText>
      </AmbientSurface>
    </AmbientEntrance>
  );
}
