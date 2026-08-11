import { AmbientEntrance, AmbientLabel, AmbientSurface, StatBlock } from '@jarvis/ui';
import type { WorkspaceWidgetProps } from '@jarvis/shared';

import { useWorkspaceContext } from '../runtime';

export function TodaySummaryWidget({ instanceId }: WorkspaceWidgetProps) {
  const { todaySummary } = useWorkspaceContext();

  return (
    <AmbientEntrance delayMs={340}>
      <AmbientSurface
        align="start"
        padding="region"
        testId={`today-summary-widget-${instanceId}`}
        variant="bare"
      >
        <AmbientLabel className="mb-3 block">Today</AmbientLabel>
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <StatBlock label="meetings" value={todaySummary.meetings} />
          <StatBlock label="tasks" value={todaySummary.tasks} />
          <StatBlock label="reminders" value={todaySummary.reminders} />
        </div>
      </AmbientSurface>
    </AmbientEntrance>
  );
}
