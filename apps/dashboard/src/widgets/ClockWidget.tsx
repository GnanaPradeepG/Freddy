import {
  AmbientEntrance,
  AmbientSurface,
  DisplayText,
} from '@jarvis/ui';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

import { useWorkspaceContext } from '../runtime';

interface ClockConfig {
  format24h?: boolean;
  showSeconds?: boolean;
  locale?: string;
}

function formatClock(
  date: Date,
  format24h: boolean,
  showSeconds: boolean,
  locale?: string,
): { time: string; date: string } {
  const time = date.toLocaleTimeString(locale, {
    hour: 'numeric',
    minute: '2-digit',
    second: showSeconds ? '2-digit' : undefined,
    hour12: !format24h,
  });

  const weekday = date.toLocaleDateString(locale, { weekday: 'long' });
  const dayMonth = date.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
  });

  return { time, date: `${weekday} · ${dayMonth}` };
}

export function ClockWidget({ config, instanceId }: WorkspaceWidgetProps) {
  const { format24h = false, showSeconds = false, locale } = config as ClockConfig;
  const { now, currentTime, compactDate } = useWorkspaceContext();

  const clock =
    format24h || showSeconds || locale
      ? formatClock(now, format24h, showSeconds, locale)
      : { time: currentTime, date: compactDate };

  return (
    <AmbientEntrance delayMs={180}>
      <AmbientSurface
        align="start"
        padding="region"
        testId={`clock-widget-${instanceId}`}
        variant="bare"
      >
        <DisplayText as="time" family="data" size="display">
          {clock.time}
        </DisplayText>
        <DisplayText className="mt-2" size="body" tone="secondary">
          {clock.date}
        </DisplayText>
      </AmbientSurface>
    </AmbientEntrance>
  );
}
