import { useEffect, useState } from 'react';

import {
  AmbientEntrance,
  AmbientSurface,
  DisplayText,
} from '@jarvis/ui';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

interface ClockConfig {
  format24h?: boolean;
  showSeconds?: boolean;
  locale?: string;
}

interface ClockState {
  time: string;
  date: string;
}

function formatClock(date: Date, format24h: boolean, showSeconds: boolean, locale?: string): ClockState {
  const time = date.toLocaleTimeString(locale, {
    hour: 'numeric',
    minute: '2-digit',
    second: showSeconds ? '2-digit' : undefined,
    hour12: !format24h,
  });

  const prettyDate = date.toLocaleDateString(locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return { time, date: prettyDate };
}

export function ClockWidget({ config, instanceId }: WorkspaceWidgetProps) {
  const { format24h = false, showSeconds = false, locale } = config as ClockConfig;
  const [clock, setClock] = useState<ClockState>(() =>
    formatClock(new Date(), format24h, showSeconds, locale),
  );

  useEffect(() => {
    const update = () => setClock(formatClock(new Date(), format24h, showSeconds, locale));
    update();

    const interval = window.setInterval(update, showSeconds ? 1000 : 30_000);
    return () => window.clearInterval(interval);
  }, [format24h, showSeconds, locale]);

  return (
    <AmbientEntrance delayMs={220}>
      <AmbientSurface
        align="start"
        padding="region"
        testId={`clock-widget-${instanceId}`}
        variant="bare"
      >
        <DisplayText as="time" family="data" size="display">
          {clock.time}
        </DisplayText>
        <DisplayText className="mt-3" size="quiet" tone="secondary">
          {clock.date}
        </DisplayText>
      </AmbientSurface>
    </AmbientEntrance>
  );
}
