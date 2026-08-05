import type {
  ProviderCapability,
  ProviderConnectionState,
  ProviderMode,
  ProviderStatus,
  ProviderType,
} from './ProviderHealth.js';

/** Per-provider management preference. */
export interface ProviderSetting {
  enabled: boolean;
}

/** Snapshot of all provider settings keyed by provider id. */
export type ProviderSettingsMap = Readonly<Record<string, ProviderSetting>>;

/**
 * Management view of an installed provider.
 * Composed by ProviderManager from registry health + settings — not a vendor shape.
 */
export interface InstalledProvider {
  id: string;
  name: string;
  version: string;
  icon: string;
  enabled: boolean;
  connected: boolean;
  health: ProviderStatus;
  connectionState: ProviderConnectionState;
  capabilities: ProviderCapability[];
  lastSync: string | null;
  type: ProviderType;
  mode: ProviderMode;
  error?: string;
}
