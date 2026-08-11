import { useEffect, useState } from 'react';

import { AmbientEntrance, AmbientSurface, DisplayText } from '@jarvis/ui';
import type { RotatingInfoItem, WorkspaceWidgetProps } from '@jarvis/shared';

import { useWorkspaceContext } from '../runtime';

const ROTATION_MS = 12_000;

export function RotatingInfoWidget({ instanceId }: WorkspaceWidgetProps) {
  const { rotatingInfo } = useWorkspaceContext();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (rotatingInfo.length <= 1) {
      return;
    }

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % rotatingInfo.length);
    }, ROTATION_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, [rotatingInfo.length]);

  const active: RotatingInfoItem | undefined = rotatingInfo[index] ?? rotatingInfo[0];

  if (!active) {
    return null;
  }

  return (
    <AmbientEntrance delayMs={500}>
      <AmbientSurface
        align="start"
        padding="region"
        testId={`rotating-info-widget-${instanceId}`}
        variant="bare"
      >
        <DisplayText className="opacity-75" size="quiet" tone="secondary">
          {active.headline}
          {active.detail ? ` — ${active.detail}` : ''}
        </DisplayText>
      </AmbientSurface>
    </AmbientEntrance>
  );
}
