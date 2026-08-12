import {
  AmbientCarouselRenderer,
  Workspace,
  WorkspaceProfileProvider,
} from '@jarvis/ui';

import { useResolvedDisplayIntent } from '@/shared/display/useResolvedDisplayIntent';
import { useAdaptiveWorkspaceFrame } from '@/workspace/useAdaptiveWorkspaceFrame';
import { widgetRegistry } from '@/widgets/WidgetRegistry';

/**
 * Spacious ambient dashboard layout — existing mission-control composition.
 * Consumes WorkspaceContext only through registered widgets.
 */
export function AmbientLayout() {
  const {
    displayIntent,
    deviceProfile,
    carouselEnabled,
    carouselIntervalMs,
    readabilityPreview,
  } = useResolvedDisplayIntent();
  const frame = useAdaptiveWorkspaceFrame(displayIntent);

  return (
    <Workspace>
      <WorkspaceProfileProvider
        deviceProfile={deviceProfile}
        displayIntent={displayIntent}
        readabilityPreview={readabilityPreview}
        reducedMotion={frame.animations.global.reducedMotion}
      >
        <div
          className="h-full w-full"
          data-display-intent={displayIntent}
          data-layout="ambient"
          data-testid="ambient-layout"
        >
          <AmbientCarouselRenderer
            carouselEnabled={carouselEnabled}
            flow="vertical"
            frame={frame}
            primaryIntervalMs={carouselIntervalMs}
            reducedMotion={frame.animations.global.reducedMotion}
            registry={widgetRegistry}
          />
        </div>
      </WorkspaceProfileProvider>
    </Workspace>
  );
}
