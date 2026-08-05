import type { ProviderSetting, ProviderSettingsMap } from '@jarvis/shared';

export type ProviderSettingsListener = (settings: ProviderSettingsMap) => void;

export interface ProviderSettingsOptions {
  /** Initial enabled/disabled map keyed by provider id. */
  initial?: Readonly<Record<string, Partial<ProviderSetting>>>;
}

/**
 * In-memory provider preference state (enable / disable).
 * No persistence / backend — suitable for mocks and Dev Console.
 */
export class ProviderSettings {
  private readonly settings = new Map<string, ProviderSetting>();
  private readonly listeners = new Set<ProviderSettingsListener>();

  constructor(options: ProviderSettingsOptions = {}) {
    for (const [id, setting] of Object.entries(options.initial ?? {})) {
      this.settings.set(id, { enabled: setting.enabled ?? true });
    }
  }

  /** Providers default to enabled until explicitly disabled. */
  isEnabled(id: string): boolean {
    return this.settings.get(id)?.enabled ?? true;
  }

  get(id: string): ProviderSetting {
    return { enabled: this.isEnabled(id) };
  }

  getAll(): ProviderSettingsMap {
    const snapshot: Record<string, ProviderSetting> = {};
    for (const [id, setting] of this.settings) {
      snapshot[id] = { ...setting };
    }
    return snapshot;
  }

  /** Ensure a known id exists in the map (defaults enabled). */
  ensure(id: string): void {
    if (!this.settings.has(id)) {
      this.settings.set(id, { enabled: true });
      this.publish();
    }
  }

  enable(id: string): void {
    this.setEnabled(id, true);
  }

  disable(id: string): void {
    this.setEnabled(id, false);
  }

  setEnabled(id: string, enabled: boolean): void {
    const current = this.settings.get(id);
    if (current?.enabled === enabled) {
      return;
    }

    this.settings.set(id, { enabled });
    this.publish();
  }

  subscribe(listener: ProviderSettingsListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private publish(): void {
    const snapshot = this.getAll();
    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }
}

export function createProviderSettings(
  options: ProviderSettingsOptions = {},
): ProviderSettings {
  return new ProviderSettings(options);
}
