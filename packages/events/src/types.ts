/**
 * Domain event published on the internal event bus.
 * @see docs/architecture.md
 */
export interface DomainEvent<TPayload = unknown> {
  id: string;
  type: string;
  payload: TPayload;
  timestamp: string;
  source: string;
  userId: string;
}

export type EventHandler<TPayload = unknown> = (
  event: DomainEvent<TPayload>,
) => void | Promise<void>;

export type Unsubscribe = () => void;

/**
 * Event bus contract for publish/subscribe communication between services.
 * @see docs/architecture.md
 */
export interface EventBus {
  publish<TPayload = unknown>(event: DomainEvent<TPayload>): Promise<void>;
  subscribe<TPayload = unknown>(eventType: string, handler: EventHandler<TPayload>): Unsubscribe;
}

/** Well-known system event types. */
export const SystemEventTypes = {
  TickHourly: 'system.tick.hourly',
  TickFifteenMinutes: 'system.tick.fifteen-minutes',
  Startup: 'system.startup',
} as const;

export type SystemEventType = (typeof SystemEventTypes)[keyof typeof SystemEventTypes];
