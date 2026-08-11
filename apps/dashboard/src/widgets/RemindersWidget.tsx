import { AmbientEntrance, AmbientLabel, AmbientSurface, DisplayText } from '@jarvis/ui';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

import { useWorkspaceContext } from '../runtime';

export function RemindersWidget({ instanceId }: WorkspaceWidgetProps) {
  const { reminderSummary } = useWorkspaceContext();

  return (
    <AmbientEntrance delayMs={420}>
      <AmbientSurface
        align="start"
        padding="region"
        testId={`reminders-widget-${instanceId}`}
        variant="bare"
      >
        <AmbientLabel className="mb-3 block">Reminders</AmbientLabel>
        <div className="flex flex-col gap-2">
          <DisplayText size="body" tone="primary">
            {reminderSummary.dueToday} due today
          </DisplayText>
          {reminderSummary.overdue > 0 ? (
            <DisplayText size="body" tone="secondary">
              {reminderSummary.overdue} overdue
            </DisplayText>
          ) : null}
        </div>
      </AmbientSurface>
    </AmbientEntrance>
  );
}
