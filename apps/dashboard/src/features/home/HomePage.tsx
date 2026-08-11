import { Workspace, WorkspaceProfileProvider, WorkspaceRenderer } from '@jarvis/ui';

import { useAdaptiveWorkspaceFrame } from '@/workspace/useAdaptiveWorkspaceFrame';
import { widgetRegistry } from '@/widgets/WidgetRegistry';

export function HomePage() {
  const frame = useAdaptiveWorkspaceFrame();

  return (
    <Workspace>
      <WorkspaceProfileProvider
        deviceProfile={frame.deviceProfile}
        reducedMotion={frame.animations.global.reducedMotion}
      >
        <WorkspaceRenderer frame={frame} registry={widgetRegistry} />
      </WorkspaceProfileProvider>
    </Workspace>
  );
}
