import { useMemo, useSyncExternalStore } from 'react';

import { Workspace, WorkspaceProfileProvider, detectWorkspaceProfile } from '@jarvis/ui';
import type { DeviceProfileId } from '@jarvis/shared';

import { CommandLayoutContent } from './command/CommandLayoutContent.js';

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

function deviceProfileForViewport(width: number, height: number): DeviceProfileId {
  const profileId = detectWorkspaceProfile({ width, height });
  if (profileId === 'portrait-monitor') {
    return 'vertical-display';
  }
  if (profileId === 'phone') {
    return 'phone';
  }
  return 'desktop';
}

/**
 * Command / information-dense ambient layout shell.
 * Same Workspace canvas + profile tokens; different presentation composition.
 */
export function CommandLayout() {
  const viewport = useSyncExternalStore(
    subscribeViewport,
    getViewportSnapshot,
    () => ({ width: 1080, height: 1920 }),
  );

  const deviceProfile = useMemo(
    () => deviceProfileForViewport(viewport.width, viewport.height),
    [viewport.width, viewport.height],
  );

  return (
    <Workspace>
      <WorkspaceProfileProvider deviceProfile={deviceProfile} reducedMotion={false}>
        <div className="relative h-full w-full min-h-0 min-w-0" data-layout="command">
          <CommandLayoutContent />
        </div>
      </WorkspaceProfileProvider>
    </Workspace>
  );
}
