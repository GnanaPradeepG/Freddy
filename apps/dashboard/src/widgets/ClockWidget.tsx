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

/** Split "2:56 am" into the glanceable numeric anchor and a smaller period suffix. */
function splitDisplayTime(time: string): { main: string; period?: string } {
  const trimmed = time.trim();
  const match = trimmed.match(/^(.+?)\s+(am|pm)$/iu);
  if (!match?.[1] || !match[2]) {
    return { main: trimmed };
  }

  return {
    main: match[1].trim(),
    period: match[2].toLowerCase(),
  };
}

export function ClockWidget({ config, instanceId }: WorkspaceWidgetProps) {
  const { format24h = false, showSeconds = false, locale } = config as ClockConfig;
  const { now, currentTime, compactDate } = useWorkspaceContext();

  const clock =
    format24h || showSeconds || locale
      ? formatClock(now, format24h, showSeconds, locale)
      : { time: currentTime, date: compactDate };

  const { main, period } = splitDisplayTime(clock.time);

  return (
    <AmbientEntrance delayMs={180}>
      <AmbientSurface
        align="start"
        padding="none"
        testId={`clock-widget-${instanceId}`}
        variant="bare"
      >
        <div className="flex max-w-full flex-col gap-[clamp(1.25rem,3.5vh,2.75rem)]">
          <div className="flex max-w-full flex-wrap items-baseline gap-x-[0.2em]">
            <DisplayText
              as="time"
              className="max-w-full leading-[0.88] tracking-[-0.04em] text-[length:min(var(--type-display),max(14cqw,12cqh))]"
              family="data"
              size="display"
            >
              {main}
            </DisplayText>
            {period ? (
              <DisplayText
                as="span"
                className="pb-[0.12em] text-[length:min(var(--type-title),max(6cqw,5cqh))]"
                family="data"
                size="title"
                tone="secondary"
              >
                {period}
              </DisplayText>
            ) : null}
          </div>
          <DisplayText
            className="max-w-full text-pretty tracking-[-0.02em] text-[length:min(var(--type-title),max(8cqw,7cqh))]"
            size="title"
            tone="primary"
          >
            {clock.date}
          </DisplayText>
        </div>
      </AmbientSurface>
    </AmbientEntrance>
  );
}
