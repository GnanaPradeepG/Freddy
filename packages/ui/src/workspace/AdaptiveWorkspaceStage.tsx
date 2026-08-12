import { useSyncExternalStore } from 'react';

import type { WorkspaceProfileId } from '@jarvis/shared';
import { detectWorkspaceProfile } from '../profile/detectProfile.js';
import { cn } from '../lib/utils.js';

import type { WorkspaceProps } from './Workspace.js';

let cachedViewport = { width: 1080, height: 1920 };

function subscribeViewport(onStoreChange: () => void) {
  window.addEventListener('resize', onStoreChange);
  window.addEventListener('orientationchange', onStoreChange);

  return () => {
    window.removeEventListener('resize', onStoreChange);
    window.removeEventListener('orientationchange', onStoreChange);
  };
}

function getViewportSnapshot() {
  const width = window.innerWidth;
  const height = window.innerHeight;

  if (cachedViewport.width !== width || cachedViewport.height !== height) {
    cachedViewport = { width, height };
  }

  return cachedViewport;
}

function useViewportProfile(): WorkspaceProfileId {
  const viewport = useSyncExternalStore(
    subscribeViewport,
    getViewportSnapshot,
    () => ({ width: 1080, height: 1920 }),
  );

  return detectWorkspaceProfile(viewport);
}

function stageClassForProfile(profileId: WorkspaceProfileId): string {
  switch (profileId) {
    case 'portrait-monitor':
      return 'h-[min(100dvh,1920px)] w-[min(100vw,calc(100dvh*9/16),1080px)]';
    case 'desktop':
    case 'tablet-landscape':
      return 'h-[min(100dvh,1200px)] w-[min(100vw,1920px)]';
    case 'tablet-portrait':
      return 'h-[min(100dvh,1366px)] w-[min(100vw,768px)]';
    case 'phone':
      return 'h-[100dvh] w-full max-w-[100vw]';
    default:
      return 'h-full w-full';
  }
}

export function AdaptiveWorkspaceStage({
  children,
  className,
}: {
  children: WorkspaceProps['children'];
  className?: string;
}) {
  const profileId = useViewportProfile();

  return (
    <div
      className={cn(
        'relative z-10 overflow-hidden @container/stage',
        stageClassForProfile(profileId),
        className,
      )}
      data-testid="workspace-stage"
      data-workspace-stage-profile={profileId}
      style={{ containerType: 'size' }}
    >
      {children}
    </div>
  );
}
