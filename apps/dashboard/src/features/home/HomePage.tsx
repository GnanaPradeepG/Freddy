import { Workspace, WorkspaceRenderer } from '@jarvis/ui';

import { defaultWorkspaceFrame } from '@/workspace/defaultWorkspaceFrame';
import { widgetRegistry } from '@/widgets/WidgetRegistry';

export function HomePage() {
  return (
    <Workspace>
      <WorkspaceRenderer frame={defaultWorkspaceFrame} registry={widgetRegistry} />
    </Workspace>
  );
}
