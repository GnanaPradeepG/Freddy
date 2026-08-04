import type { WorkspaceWidgetProps } from '@jarvis/shared';

interface GreetingConfig {
  name?: string;
}

function getGreeting(date: Date): string {
  const hour = date.getHours();

  if (hour < 12) {
    return 'Good morning';
  }

  if (hour < 18) {
    return 'Good afternoon';
  }

  return 'Good evening';
}

export function GreetingWidget({ config, instanceId }: WorkspaceWidgetProps) {
  const { name } = config as GreetingConfig;
  const greeting = getGreeting(new Date());
  const message = name ? `${greeting}, ${name}` : greeting;

  return (
    <div
      className="border-border/40 bg-card/30 text-foreground flex h-full w-full flex-col justify-center rounded-2xl border px-6 backdrop-blur-md"
      data-testid={`greeting-widget-${instanceId}`}
    >
      <p className="text-3xl font-light tracking-tight md:text-4xl">{message}</p>
      <p className="text-muted-foreground mt-2 text-sm">Mission Control is ready.</p>
    </div>
  );
}
