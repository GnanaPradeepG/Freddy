import type {
  AttentionFocus,
  CalendarEvent,
  ConnectivityInfo,
  DeviceIdentity,
  DeviceInfo,
  InternetStatus,
  ListeningState,
  PresenceState,
  ProviderCapability,
  ProviderConnectionState,
  ProviderHealth,
  ProviderMode,
  ProviderType,
  Reminder,
  ReminderSummary,
  RoomEnvironment,
  RotatingInfoItem,
  Task,
  TodaySummary,
  WeatherSnapshot,
  WorkspaceAttentionMode,
} from '@jarvis/shared';

/**
 * Partial contribution a provider may emit.
 * Fields are provider-agnostic — never Google/Outlook/etc. shapes.
 */
export interface ProviderPatch {
  currentTime?: string;
  currentDate?: string;
  compactDate?: string;
  userName?: string;
  weather?: WeatherSnapshot;
  room?: RoomEnvironment;
  connectivity?: ConnectivityInfo;
  internetStatus?: InternetStatus;
  device?: DeviceInfo;
  deviceIdentity?: DeviceIdentity;
  upcomingEvents?: CalendarEvent[];
  reminders?: Reminder[];
  reminderSummary?: ReminderSummary;
  tasks?: Task[];
  todaySummary?: TodaySummary;
  smartSuggestion?: string;
  listeningState?: ListeningState;
  presence?: PresenceState;
  rotatingInfo?: RotatingInfoItem[];
  attentionMode?: WorkspaceAttentionMode;
  attentionFocus?: AttentionFocus;
}

/**
 * Common provider contract for all integrations.
 *
 * Supports:
 * - **Lifecycle** via initialize / connect / disconnect / dispose
 * - **Pull** via `refresh` (polling / on-demand)
 * - **Push** via optional `subscribe` (WebSockets, sensors, later)
 * - **Diagnostics** via `health` + `capabilities`
 *
 * UI never imports providers — only ContextAggregator / ProviderRegistry do.
 */
export interface Provider {
  /** Stable provider id, e.g. "mock.calendar", "google.calendar". */
  readonly id: string;

  /** Human-readable diagnostics label. */
  readonly name: string;

  /** Integration family (google, mock, spotify, …). */
  readonly type: ProviderType;

  /** Whether this adapter is fixture-backed or live. */
  readonly mode: ProviderMode;

  /** Semver-style adapter version for management UI. */
  readonly version?: string;

  /** Short icon key / glyph for management UI. */
  readonly icon?: string;

  /**
   * Suggested poll interval in ms.
   * `0` / omitted = on-demand or push-only (aggregator still may refresh on tick).
   */
  readonly pollIntervalMs?: number;

  /** Prepare internal state / clients. Idempotent. */
  initialize(): void | Promise<void>;

  /**
   * Establish a session (OAuth token refresh, websocket open, etc.).
   * Mock providers mark themselves connected without network I/O.
   */
  connect(): void | Promise<void>;

  /** Tear down the active session without disposing the provider. */
  disconnect(): void | Promise<void>;

  /** Pull a snapshot contribution for the given instant. */
  refresh(now?: Date): ProviderPatch | Promise<ProviderPatch>;

  /** Current diagnostics snapshot. */
  health(): ProviderHealth;

  /** Release resources permanently. Provider must not be reused after dispose. */
  dispose(): void | Promise<void>;

  /**
   * Optional push channel. Return an unsubscribe function.
   * Future WebSocket / event-driven providers implement this.
   */
  subscribe?(listener: (patch: ProviderPatch) => void): () => void;

  /** Declared domain capabilities this provider can contribute. */
  capabilities(): readonly ProviderCapability[];
}

/**
 * @deprecated Prefer {@link Provider}. Kept as a transitional alias.
 */
export type ContextProvider = Provider;

/** Named specialty providers — convenience for typed mock/real adapters. */
export interface CalendarProvider extends Provider {
  getUpcomingEvents(now: Date): CalendarEvent[] | Promise<CalendarEvent[]>;
}

export interface ReminderProvider extends Provider {
  getReminders(now: Date): Reminder[] | Promise<Reminder[]>;
}

export interface WeatherProvider extends Provider {
  getWeather(now: Date): WeatherSnapshot | Promise<WeatherSnapshot>;
}

export interface NetworkProvider extends Provider {
  getInternetStatus(now: Date): InternetStatus | Promise<InternetStatus>;
}

export interface DeviceProvider extends Provider {
  getDeviceSnapshot(now: Date): DeviceInfo | Promise<DeviceInfo>;
}

export type {
  ProviderCapability,
  ProviderConnectionState,
  ProviderHealth,
  ProviderMode,
  ProviderType,
};
