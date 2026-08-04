import type { WorkspaceWidgetProps } from '@jarvis/shared';

interface PlaceholderConfig {
  title?: string;
  message?: string;
}

export function PlaceholderWidget({ config, instanceId }: WorkspaceWidgetProps) {
  const { title = 'Placeholder', message = 'Widget slot reserved for future content.' } =
    config as PlaceholderConfig;

  return (
    <div
      className="border-border/40 bg-card/20 text-foreground flex h-full w-full flex-col justify-center rounded-2xl border border-dashed px-6 backdrop-blur-md"
      data-testid={`placeholder-widget-${instanceId}`}
    >
      <p className="text-muted-foreground text-sm tracking-[0.2em] uppercase">{title}</p>
      <p className="mt-2 text-lg font-light">{message}</p>
    </div>
  );
}
