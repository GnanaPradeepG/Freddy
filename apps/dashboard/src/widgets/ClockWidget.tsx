import { useEffect, useState } from 'react';

import type { WorkspaceWidgetProps } from '@jarvis/shared';

interface ClockConfig {
  format24h?: boolean;
  showSeconds?: boolean;
}

function formatTime(date: Date, format24h: boolean, showSeconds: boolean): string {
  return date.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: showSeconds ? '2-digit' : undefined,
    hour12: !format24h,
  });
}

export function ClockWidget({ config, instanceId }: WorkspaceWidgetProps) {
  const { format24h = false, showSeconds = true } = config as ClockConfig;
  const [time, setTime] = useState(() => formatTime(new Date(), format24h, showSeconds));

  useEffect(() => {
    const update = () => setTime(formatTime(new Date(), format24h, showSeconds));
    update();

    const interval = window.setInterval(update, showSeconds ? 1000 : 60_000);
    return () => window.clearInterval(interval);
  }, [format24h, showSeconds]);

  return (
    <div
      className="border-border/40 bg-card/30 text-foreground flex h-full w-full flex-col justify-center rounded-2xl border px-6 backdrop-blur-md"
      data-testid={`clock-widget-${instanceId}`}
    >
      <p className="text-muted-foreground text-sm tracking-[0.2em] uppercase">Time</p>
      <p className="mt-2 font-mono text-4xl font-light tracking-tight md:text-5xl">{time}</p>
    </div>
  );
}
