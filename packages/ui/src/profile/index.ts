export {
  DEFAULT_WORKSPACE_PROFILE_ID,
  getWorkspaceProfile,
  WORKSPACE_PROFILES,
} from './profiles.js';

export { detectWorkspaceProfile, deviceProfileHint, resolveTabletHint } from './detectProfile.js';

export { resolveWorkspaceProfile } from './resolveProfile.js';
export type { ResolveProfileOptions } from './resolveProfile.js';

export { profileToCssVars } from './profileTokens.js';

export {
  WorkspaceProfileProvider,
  useWorkspaceProfileContext,
} from './WorkspaceProfileProvider.js';
export type {
  WorkspaceProfileContextValue,
  WorkspaceProfileProviderProps,
} from './WorkspaceProfileProvider.js';
