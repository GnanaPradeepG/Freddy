/**
 * Unified runtime context for the workspace UI.
 * Produced by the Core Runtime — widgets consume this, never raw providers.
 */

/** Voice-ready assistant state (placeholder until real voice runtime). */
export type ListeningState =
  | 'idle'
  | 'listening'
  | 'hearing'
  | 'thinking'
  | 'responding'
  /** @deprecated Prefer `thinking` — kept for transitional mocks. */
  | 'processing';

/** Network connectivity as shown in ambient status. */
export type InternetStatus = 'online' | 'offline' | 'limited';

/** Time-of-day period driving ambient atmosphere. */
export type PeriodOfDay = 'morning' | 'afternoon' | 'evening' | 'night';

/** Visual theme aligned with the active period. */
export type AmbientThemeId = PeriodOfDay;

/** Motion budget for ambient animations. */
export type AnimationIntensity = 'minimal' | 'subtle' | 'normal' | 'elevated';

/** Aggregate device health for ambient status surfaces. */
export type DeviceHealth = 'healthy' | 'degraded' | 'critical';

/** Presence placeholder — future PIR / sensor integration. */
export type PresenceState = 'home' | 'away' | 'detected';

/** Workspace attention mode — idle calm vs temporary focus enlargement. */
export type WorkspaceAttentionMode = 'idle' | 'attention';

export interface WeatherSnapshot {
  /** Short label for status surfaces, e.g. "24°". */
  temperature: string;
  /** Optional human-readable condition, e.g. "Partly Cloudy". */
  condition: string;
  /** Optional location label. */
  location?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  startsAt: string;
  endsAt?: string;
  location?: string;
  /** Optional platform label, e.g. "Microsoft Teams". */
  platform?: string;
  /** Optional duration label, e.g. "45 min". */
  durationLabel?: string;
}

export interface Reminder {
  id: string;
  title: string;
  dueAt?: string;
  priority: 'low' | 'normal' | 'high';
}

export interface Task {
  id: string;
  title: string;
  priority: 'low' | 'normal' | 'high';
  /** Display-ready due time, e.g. "3:00 PM". */
  dueTime?: string;
  completed: boolean;
}

export interface TodaySummary {
  meetings: number;
  tasks: number;
  reminders: number;
}

export interface RoomEnvironment {
  temperature: string;
  humidity: string;
}

export interface ConnectivityInfo {
  status: InternetStatus;
  /** Round-trip latency in milliseconds when online. */
  latencyMs?: number;
}

export interface DeviceIdentity {
  name: string;
  platform: string;
}

export interface ReminderSummary {
  dueToday: number;
  overdue: number;
}

export type RotatingInfoCategory =
  | 'weather'
  | 'traffic'
  | 'news'
  | 'github'
  | 'spotify'
  | 'packages'
  | 'finance'
  | 'commute'
  | 'briefing'
  | 'suggestion';

export interface RotatingInfoItem {
  id: string;
  category: RotatingInfoCategory;
  headline: string;
  detail?: string;
}

export interface AttentionFocus {
  type: 'meeting' | 'reminder' | 'voice' | 'alert';
  headline: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
}

/**
 * Provider-agnostic device vitals.
 * Never expose vendor-specific sensor payloads here.
 */
export interface DeviceInfo {
  health: DeviceHealth;
  batteryPercent: number;
  memoryUsagePercent: number;
  cpuLoadPercent: number;
}

/**
 * Aggregated snapshot of everything widgets may display.
 * Source of each field is opaque to consumers — only the Core Runtime knows.
 */
export interface WorkspaceContext {
  /** Canonical instant used to derive time-sensitive fields. */
  now: Date;
  /** Display-ready clock time. */
  currentTime: string;
  /** Display-ready calendar date. */
  currentDate: string;
  /** Compact date paired with the clock, e.g. "Wednesday · 12 August". */
  compactDate: string;
  /** Derived period of day (local time). */
  periodOfDay: PeriodOfDay;
  /** Optional user name for greeting personalization. */
  userName?: string;
  weather: WeatherSnapshot;
  room: RoomEnvironment;
  connectivity: ConnectivityInfo;
  internetStatus: InternetStatus;
  device: DeviceInfo;
  deviceIdentity: DeviceIdentity;
  upcomingEvents: CalendarEvent[];
  reminders: Reminder[];
  reminderSummary: ReminderSummary;
  tasks: Task[];
  todaySummary: TodaySummary;
  /** Human-readable status line for ambient context surfaces. */
  statusMessage: string;
  /** Subtle smart suggestion for the ambient suggestion region. */
  smartSuggestion: string;
  listeningState: ListeningState;
  presence: PresenceState;
  rotatingInfo: RotatingInfoItem[];
  attentionMode: WorkspaceAttentionMode;
  attentionFocus?: AttentionFocus;
  /** Ambient theme id (typically mirrors periodOfDay). */
  theme: AmbientThemeId;
  animationIntensity: AnimationIntensity;
}
