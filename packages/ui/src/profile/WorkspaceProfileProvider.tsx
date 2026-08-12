import {
  createContext,
  type ReactNode,
  useContext,
  useMemo,
  useSyncExternalStore,
} from 'react';

import type { DeviceProfileId, DisplayIntent, ViewportMetrics, WorkspaceProfile } from '@jarvis/shared';

import { cn } from '../lib/utils.js';
import { DEFAULT_WORKSPACE_PROFILE_ID, getWorkspaceProfile } from './profiles.js';
import { profileToCssVars } from './profileTokens.js';
import { resolveWorkspaceProfile, type ReadabilityPreview } from './resolveProfile.js';

const SSR_VIEWPORT: ViewportMetrics = { width: 1080, height: 1920 };

/** Cached snapshot — useSyncExternalStore requires referential stability. */
let cachedViewport: ViewportMetrics = SSR_VIEWPORT;

function subscribeViewport(onStoreChange: () => void) {
  window.addEventListener('resize', onStoreChange);
  window.addEventListener('orientationchange', onStoreChange);

  return () => {
    window.removeEventListener('resize', onStoreChange);
    window.removeEventListener('orientationchange', onStoreChange);
  };
}

function getViewportSnapshot(): ViewportMetrics {
  const width = window.innerWidth;
  const height = window.innerHeight;

  if (cachedViewport.width !== width || cachedViewport.height !== height) {
    cachedViewport = { width, height };
  }

  return cachedViewport;
}

function useViewportMetrics(): ViewportMetrics {
  return useSyncExternalStore(subscribeViewport, getViewportSnapshot, () => SSR_VIEWPORT);
}

export interface WorkspaceProfileContextValue {
  profile: WorkspaceProfile;
  cssVars: ReturnType<typeof profileToCssVars>;
  viewport: ViewportMetrics;
}

const WorkspaceProfileContext = createContext<WorkspaceProfileContextValue | null>(null);

export interface WorkspaceProfileProviderProps {
  children: ReactNode;
  /** Engine device profile hint from WorkspaceFrame.deviceProfile. */
  deviceProfile?: DeviceProfileId;
  /** Engine reduced-motion flag from WorkspaceFrame.animations.global. */
  reducedMotion?: boolean;
  /** Presentation intent for typography and spacing hierarchy. */
  displayIntent?: DisplayIntent;
  /** Dev-only readability preview preset. */
  readabilityPreview?: ReadabilityPreview;
  className?: string;
}

/**
 * Provides the active workspace profile and CSS token variables to the tree.
 * Profile detection is centralized here — components consume tokens via hooks.
 */
export function WorkspaceProfileProvider({
  children,
  deviceProfile,
  reducedMotion = false,
  displayIntent,
  readabilityPreview = 'normal',
  className,
}: WorkspaceProfileProviderProps) {
  const viewport = useViewportMetrics();

  const profile = useMemo(() => {
    const options: Parameters<typeof resolveWorkspaceProfile>[0] = {
      viewport,
      reducedMotion,
      readabilityPreview,
    };

    if (deviceProfile !== undefined) {
      options.deviceProfile = deviceProfile;
    }

    if (displayIntent !== undefined) {
      options.displayIntent = displayIntent;
    }

    return resolveWorkspaceProfile(options);
  }, [viewport, deviceProfile, reducedMotion, displayIntent, readabilityPreview]);

  const value = useMemo<WorkspaceProfileContextValue>(
    () => ({
      profile,
      cssVars: profileToCssVars(profile),
      viewport,
    }),
    [profile, viewport],
  );

  return (
    <WorkspaceProfileContext.Provider value={value}>
      <div
        className={cn('h-full w-full', className)}
        data-workspace-profile={profile.id}
        data-workspace-density={profile.density}
        data-display-intent={displayIntent ?? undefined}
        data-readability-preview={readabilityPreview}
        style={value.cssVars}
      >
        {children}
      </div>
    </WorkspaceProfileContext.Provider>
  );
}

function useWorkspaceProfileContext(): WorkspaceProfileContextValue {
  const context = useContext(WorkspaceProfileContext);

  if (!context) {
    const fallbackProfile = getWorkspaceProfile(DEFAULT_WORKSPACE_PROFILE_ID);

    return {
      profile: fallbackProfile,
      cssVars: profileToCssVars(fallbackProfile),
      viewport: SSR_VIEWPORT,
    };
  }

  return context;
}

export { useWorkspaceProfileContext };
