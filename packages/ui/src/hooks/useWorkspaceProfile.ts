import type { WorkspaceProfile, WorkspaceProfileId } from '@jarvis/shared';

import { useWorkspaceProfileContext } from '../profile/WorkspaceProfileProvider.js';

export interface WorkspaceProfileHookResult {
  profile: WorkspaceProfile;
  profileId: WorkspaceProfileId;
  density: WorkspaceProfile['density'];
  readableWidth: string;
  animation: WorkspaceProfile['animation'];
  widgetSizing: WorkspaceProfile['widgetSizing'];
}

/** Read the active adaptive workspace profile from context. */
export function useWorkspaceProfile(): WorkspaceProfileHookResult {
  const { profile } = useWorkspaceProfileContext();

  return {
    profile,
    profileId: profile.id,
    density: profile.density,
    readableWidth: profile.readableWidth,
    animation: profile.animation,
    widgetSizing: profile.widgetSizing,
  };
}
