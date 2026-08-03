import { randomUUID } from 'node:crypto';

import type { DomainEvent } from './types.js';

export interface CreateDomainEventOptions<TPayload> {
  type: string;
  payload: TPayload;
  source: string;
  userId: string;
}

/** Factory for creating well-formed domain events. */
export function createDomainEvent<TPayload>(
  options: CreateDomainEventOptions<TPayload>,
): DomainEvent<TPayload> {
  return {
    id: randomUUID(),
    type: options.type,
    payload: options.payload,
    timestamp: new Date().toISOString(),
    source: options.source,
    userId: options.userId,
  };
}

export type { DomainEvent, EventBus, EventHandler, SystemEventType, Unsubscribe } from './types.js';
export { SystemEventTypes } from './types.js';
