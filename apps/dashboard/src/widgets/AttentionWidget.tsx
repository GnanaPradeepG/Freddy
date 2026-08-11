import { AmbientEntrance, AmbientLabel, AmbientSurface, DisplayText } from '@jarvis/ui';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

import { useWorkspaceContext } from '../runtime';

/** Full-screen attention overlay — visible only when attention mode is active. */
export function AttentionWidget({ instanceId }: WorkspaceWidgetProps) {
  const { attentionMode, attentionFocus } = useWorkspaceContext();

  if (attentionMode !== 'attention' || !attentionFocus) {
    return null;
  }

  return (
    <AmbientEntrance delayMs={0} durationMs={400}>
      <AmbientSurface
        align="center"
        className="bg-[hsl(230_18%_5%_/0.92)] backdrop-blur-sm"
        padding="region"
        testId={`attention-widget-${instanceId}`}
        variant="bare"
      >
        <div className="flex max-w-[36rem] flex-col items-center gap-6 text-center">
          <AmbientLabel>{attentionFocus.headline}</AmbientLabel>
          <DisplayText as="h2" size="hero">
            {attentionFocus.title}
          </DisplayText>
          {attentionFocus.subtitle ? (
            <DisplayText size="title" tone="secondary">
              {attentionFocus.subtitle}
            </DisplayText>
          ) : null}
          {attentionFocus.actionLabel ? (
            <DisplayText className="opacity-80" size="body" tone="secondary">
              {attentionFocus.actionLabel}
            </DisplayText>
          ) : null}
        </div>
      </AmbientSurface>
    </AmbientEntrance>
  );
}
