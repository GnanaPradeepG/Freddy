/**
 * Unified runtime context for the workspace UI.
 * Produced by the Core Runtime — widgets consume this, never raw providers.
 */

/** Assistant listening presence (no voice integration required). */
export type ListeningState = 'idle' | 'listening' | 'processing';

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

export interface WeatherSnapshot {
  /** Short label for status surfaces, e.g. "22°". */
  temperature: string;
  /** Optional human-readable condition, e.g. "Cloudy". */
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
}

export interface Reminder {
  id: string;
  title: string;
  dueAt?: string;
  priority: 'low' | 'normal' | 'high';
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
  /** Derived period of day (local time). */
  periodOfDay: PeriodOfDay;
  weather: WeatherSnapshot;
  internetStatus: InternetStatus;
  device: DeviceInfo;
  upcomingEvents: CalendarEvent[];
  reminders: Reminder[];
  /** Human-readable status line for ambient context surfaces. */
  statusMessage: string;
  listeningState: ListeningState;
  /** Ambient theme id (typically mirrors periodOfDay). */
  theme: AmbientThemeId;
  animationIntensity: AnimationIntensity;
}
