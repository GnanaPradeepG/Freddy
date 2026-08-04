import { Workspace, WorkspaceProfileProvider, WorkspaceRenderer } from '@jarvis/ui';

import { defaultWorkspaceFrame } from '@/workspace/defaultWorkspaceFrame';
import { widgetRegistry } from '@/widgets/WidgetRegistry';

export function HomePage() {
  return (
    <Workspace>
      <WorkspaceProfileProvider
        deviceProfile={defaultWorkspaceFrame.deviceProfile}
        reducedMotion={defaultWorkspaceFrame.animations.global.reducedMotion}
      >
        <WorkspaceRenderer frame={defaultWorkspaceFrame} registry={widgetRegistry} />
      </WorkspaceProfileProvider>
    </Workspace>
  );
}
