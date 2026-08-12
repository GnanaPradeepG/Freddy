import { useMemo, useSyncExternalStore } from 'react';

import type { DisplayIntent, WorkspaceFrame } from '@jarvis/shared';
import { detectWorkspaceProfile } from '@jarvis/ui';

import { generateAdaptiveWorkspaceFrame } from './adaptiveWorkspaceFrame.js';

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

/** Reactive WorkspaceFrame driven by viewport profile and display intent. */
export function useAdaptiveWorkspaceFrame(displayIntent: DisplayIntent): WorkspaceFrame {
  const viewport = useSyncExternalStore(
    subscribeViewport,
    getViewportSnapshot,
    () => ({ width: 1080, height: 1920 }),
  );

  return useMemo(() => {
    const profileId = detectWorkspaceProfile(viewport);
    return generateAdaptiveWorkspaceFrame(profileId, displayIntent);
  }, [viewport.width, viewport.height, displayIntent]);
}
