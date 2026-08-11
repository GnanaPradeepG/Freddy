import { AmbientEntrance, AmbientSurface, DisplayText } from '@jarvis/ui';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

import { useWorkspaceContext } from '../runtime';

export function SuggestionWidget({ instanceId }: WorkspaceWidgetProps) {
  const { smartSuggestion } = useWorkspaceContext();

  return (
    <AmbientEntrance delayMs={480}>
      <AmbientSurface
        align="start"
        padding="region"
        testId={`suggestion-widget-${instanceId}`}
        variant="bare"
      >
        <DisplayText className="opacity-80" size="body" tone="secondary">
          {smartSuggestion}
        </DisplayText>
      </AmbientSurface>
    </AmbientEntrance>
  );
}
