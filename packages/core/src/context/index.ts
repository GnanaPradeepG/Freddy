export { BaseProvider } from './BaseProvider.js';
export type { BaseProviderOptions } from './BaseProvider.js';

export { ContextAggregator, createContextAggregator } from './ContextAggregator.js';
export type {
  AggregateOptions,
  ContextAggregatorOptions,
  ContextListener,
  ProviderHealthListener,
} from './ContextAggregator.js';

export type {
  CalendarProvider,
  ContextProvider,
  DeviceProvider,
  NetworkProvider,
  Provider,
  ProviderPatch,
  ReminderProvider,
  WeatherProvider,
} from './Provider.js';

export {
  createProviderRegistry,
  ProviderRegistry,
} from './ProviderRegistry.js';
export type { ProviderRegistryOptions } from './ProviderRegistry.js';

export {
  createProviderSettings,
  ProviderSettings,
} from './ProviderSettings.js';
export type {
  ProviderSettingsListener,
  ProviderSettingsOptions,
} from './ProviderSettings.js';

export {
  createProviderManager,
  ProviderManager,
} from './ProviderManager.js';
export type {
  InstalledProvidersListener,
  ProviderManagerOptions,
} from './ProviderManager.js';

export {
  createInitialProviderHealth,
  resolveProviderMode,
  resolveProviderName,
  resolveProviderType,
} from './providerHealth.js';

export {
  createEmptyWorkspaceContext,
  finalizeWorkspaceContext,
} from './WorkspaceContext.js';
export type {
  AmbientThemeId,
  AnimationIntensity,
  CalendarEvent,
  DeviceHealth,
  DeviceInfo,
  InternetStatus,
  ListeningState,
  PeriodOfDay,
  Reminder,
  WeatherSnapshot,
  WorkspaceContext,
} from './WorkspaceContext.js';
