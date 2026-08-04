import {
  AmbientEntrance,
  AmbientSurface,
  DisplayText,
} from '@jarvis/ui';
import { useWorkspaceContext } from '@jarvis/context';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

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

  const prettyDate = date.toLocaleDateString(locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return { time, date: prettyDate };
}

export function ClockWidget({ config, instanceId }: WorkspaceWidgetProps) {
  const { format24h = false, showSeconds = false, locale } = config as ClockConfig;
  const { now, currentTime, currentDate } = useWorkspaceContext();

  const clock =
    format24h || showSeconds || locale
      ? formatClock(now, format24h, showSeconds, locale)
      : { time: currentTime, date: currentDate };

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
