export {
  DEFAULT_WORKSPACE_PROFILE_ID,
  getWorkspaceProfile,
  WORKSPACE_PROFILES,
} from './profiles.js';

export { detectWorkspaceProfile, deviceProfileHint, resolveTabletHint } from './detectProfile.js';

export {
  detectDisplayIntent,
  resolveDisplayIntent,
} from './displayIntent.js';
export type { DisplayIntentSetting, ResolveDisplayIntentOptions } from './displayIntent.js';

export { resolveWorkspaceProfile } from './resolveProfile.js';
export type { ReadabilityPreview, ResolveProfileOptions } from './resolveProfile.js';

export { profileToCssVars } from './profileTokens.js';

export {
  WorkspaceProfileProvider,
  useWorkspaceProfileContext,
} from './WorkspaceProfileProvider.js';
export type {
  WorkspaceProfileContextValue,
  WorkspaceProfileProviderProps,
} from './WorkspaceProfileProvider.js';
