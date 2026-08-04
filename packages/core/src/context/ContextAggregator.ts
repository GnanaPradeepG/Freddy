import type { ListeningState, ProviderHealth, WorkspaceContext } from '@jarvis/shared';

import {
  animationIntensityForPeriod,
  detectPeriodOfDay,
} from '../ambient/periodOfDay.js';
import { deriveStatusMessage } from '../ambient/statusMessage.js';
import { IntervalScheduler } from '../scheduler/IntervalScheduler.js';
import { formatCurrentDate, formatCurrentTime } from '../time/formatTime.js';

import type { ContextProvider, ProviderPatch } from './Provider.js';
import { createInitialProviderHealth } from './providerHealth.js';
import { createEmptyWorkspaceContext, finalizeWorkspaceContext } from './WorkspaceContext.js';

export interface AggregateOptions {
  /** Override the clock instant (tests / seeded demos). */
  now?: Date;
  /** Override device listening when the UI simulates presence. */
  listeningState?: ListeningState;
}

export interface ContextAggregatorOptions {
  /** Providers contributing to WorkspaceContext. */
  providers?: ContextProvider[];
  /** Default poll interval when providers omit pollIntervalMs. */
  pollIntervalMs?: number;
  /** Clock source (injectable for tests). */
  now?: () => Date;
  /** Seed context before the first refresh. */
  initialContext?: WorkspaceContext;
}

export type ContextListener = (context: Readonly<WorkspaceContext>) => void;
export type ProviderHealthListener = (health: readonly ProviderHealth[]) => void;

const DEFAULT_POLL_MS = 30_000;

/**
 * Core Runtime orchestrator.
 *
 * - Initializes providers
 * - Requests updates (poll and/or push)
 * - Merges provider patches into one immutable WorkspaceContext
 * - Tracks ProviderHealth for diagnostics
 * - Notifies subscribers when data changes
 *
 * The UI never talks to providers — only to this aggregator.
 */
export class ContextAggregator {
  private readonly providers: ContextProvider[];
  private readonly pollIntervalMs: number;
  private readonly nowFn: () => Date;
  private readonly listeners = new Set<ContextListener>();
  private readonly healthListeners = new Set<ProviderHealthListener>();
  private readonly scheduler = new IntervalScheduler();
  private readonly pushUnsubscribers: Array<() => void> = [];
  private readonly providerHealth = new Map<string, ProviderHealth>();

  private context: WorkspaceContext;
  private running = false;
  private refreshInFlight: Promise<WorkspaceContext> | null = null;
  private lastRefreshedAt: Date | null = null;
  private clockOverride: Date | null = null;

  constructor(options: ContextAggregatorOptions = {}) {
    this.providers = options.providers ?? [];
    this.pollIntervalMs = options.pollIntervalMs ?? DEFAULT_POLL_MS;
    this.nowFn = options.now ?? (() => new Date());
    this.context = options.initialContext ?? createEmptyWorkspaceContext(this.nowFn());

    for (const provider of this.providers) {
      this.providerHealth.set(provider.id, createInitialProviderHealth(provider));
    }
  }

  /** Current immutable snapshot. */
  getContext(): Readonly<WorkspaceContext> {
    return this.context;
  }

  /** Registered providers (read-only). */
  getProviders(): readonly ContextProvider[] {
    return this.providers;
  }

  /** Latest health snapshot for every registered provider. */
  getProviderHealth(): readonly ProviderHealth[] {
    return this.providers.map(
      (provider) => this.providerHealth.get(provider.id) ?? createInitialProviderHealth(provider),
    );
  }

  /** Timestamp of the last completed refresh/publish, or null before first refresh. */
  getLastRefreshedAt(): Date | null {
    return this.lastRefreshedAt;
  }

  /**
   * Override the aggregator's clock (diagnostics / demos).
   * Pass `null` to restore the live clock source.
   */
  setClockOverride(now: Date | null): void {
    this.clockOverride = now;
  }

  /** Active clock override, if any. */
  getClockOverride(): Date | null {
    return this.clockOverride;
  }

  /** Subscribe to context changes. Returns unsubscribe. */
  subscribe(listener: ContextListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /** Subscribe to provider health changes. Returns unsubscribe. */
  subscribeHealth(listener: ProviderHealthListener): () => void {
    this.healthListeners.add(listener);
    return () => {
      this.healthListeners.delete(listener);
    };
  }

  /** Start providers, perform an initial refresh, and begin polling. */
  async start(): Promise<Readonly<WorkspaceContext>> {
    if (this.running) {
      return this.context;
    }

    this.running = true;

    await Promise.all(
      this.providers.map(async (provider) => {
        await provider.start?.();
      }),
    );

    for (const provider of this.providers) {
      if (provider.subscribe) {
        this.pushUnsubscribers.push(
          provider.subscribe((patch) => {
            this.applyPushPatch(patch);
          }),
        );
      }
    }

    const context = await this.refresh();

    const interval = this.resolvePollInterval();
    this.scheduler.start(() => {
      void this.refresh();
    }, interval);

    return context;
  }

  /** Stop polling, push subscriptions, and provider lifecycles. */
  stop(): void {
    if (!this.running) {
      return;
    }

    this.running = false;
    this.scheduler.stop();

    for (const unsubscribe of this.pushUnsubscribers.splice(0)) {
      unsubscribe();
    }

    for (const provider of this.providers) {
      void provider.stop?.();
    }
  }

  /**
   * Request a fresh aggregation from all providers.
   * Safe to call while running or for one-shot (test) use without start().
   */
  async refresh(options: AggregateOptions = {}): Promise<Readonly<WorkspaceContext>> {
    if (this.refreshInFlight) {
      await this.refreshInFlight;
    }

    this.refreshInFlight = this.aggregate(options);
    try {
      const next = await this.refreshInFlight;
      this.publish(next);
      return next;
    } finally {
      this.refreshInFlight = null;
    }
  }

  /** One-shot merge without starting the scheduler (tests / SSR seed). */
  async aggregate(options: AggregateOptions = {}): Promise<WorkspaceContext> {
    const now = options.now ?? this.resolveNow();
    const patches = await Promise.all(
      this.providers.map((provider) => this.fetchProvider(provider, now)),
    );

    this.publishHealth();
    const merged = this.mergePatches(now, patches, options.listeningState);
    return finalizeWorkspaceContext(merged);
  }

  private async fetchProvider(provider: ContextProvider, now: Date): Promise<ProviderPatch> {
    const started = nowMs();
    const base = this.providerHealth.get(provider.id) ?? createInitialProviderHealth(provider);

    try {
      const patch = await Promise.resolve(provider.fetch(now));
      const latency = Math.max(0, Math.round(nowMs() - started));

      this.providerHealth.set(provider.id, {
        id: base.id,
        name: base.name,
        mode: base.mode,
        status: 'healthy',
        lastUpdated: new Date().toISOString(),
        latency,
      });

      return patch;
    } catch (error) {
      const latency = Math.max(0, Math.round(nowMs() - started));
      const message = error instanceof Error ? error.message : String(error);

      this.providerHealth.set(provider.id, {
        ...base,
        status: 'down',
        lastUpdated: new Date().toISOString(),
        latency,
        error: message,
      });

      return {};
    }
  }

  private applyPushPatch(patch: ProviderPatch): void {
    if (!this.running) {
      return;
    }

    const now = this.resolveNow();
    const base = { ...this.context, now };
    const merged = this.mergePatches(now, [this.contextToPatch(base), patch]);
    const next = finalizeWorkspaceContext(merged);
    this.publish(next);
  }

  private mergePatches(
    now: Date,
    patches: ProviderPatch[],
    listeningOverride?: ListeningState,
  ): Omit<
    WorkspaceContext,
    'periodOfDay' | 'theme' | 'animationIntensity' | 'statusMessage'
  > &
    Partial<
      Pick<WorkspaceContext, 'periodOfDay' | 'theme' | 'animationIntensity' | 'statusMessage'>
    > {
    let currentTime = formatCurrentTime(now);
    let currentDate = formatCurrentDate(now);
    let weather = this.context.weather;
    let internetStatus = this.context.internetStatus;
    let device = this.context.device;
    let upcomingEvents = this.context.upcomingEvents;
    let reminders = this.context.reminders;
    let listeningState = this.context.listeningState;

    for (const patch of patches) {
      if (patch.currentTime !== undefined) {
        currentTime = patch.currentTime;
      }
      if (patch.currentDate !== undefined) {
        currentDate = patch.currentDate;
      }
      if (patch.weather !== undefined) {
        weather = patch.weather;
      }
      if (patch.internetStatus !== undefined) {
        internetStatus = patch.internetStatus;
      }
      if (patch.device !== undefined) {
        device = patch.device;
      }
      if (patch.upcomingEvents !== undefined) {
        upcomingEvents = patch.upcomingEvents;
      }
      if (patch.reminders !== undefined) {
        reminders = patch.reminders;
      }
      if (patch.listeningState !== undefined) {
        listeningState = patch.listeningState;
      }
    }

    if (listeningOverride !== undefined) {
      listeningState = listeningOverride;
    }

    const periodOfDay = detectPeriodOfDay(now);

    return {
      now,
      currentTime,
      currentDate,
      periodOfDay,
      weather,
      internetStatus,
      device,
      upcomingEvents,
      reminders,
      listeningState,
      theme: periodOfDay,
      animationIntensity: animationIntensityForPeriod(periodOfDay),
      statusMessage: deriveStatusMessage({ now, upcomingEvents, reminders }),
    };
  }

  private contextToPatch(context: WorkspaceContext): ProviderPatch {
    return {
      currentTime: context.currentTime,
      currentDate: context.currentDate,
      weather: context.weather,
      internetStatus: context.internetStatus,
      device: context.device,
      upcomingEvents: context.upcomingEvents,
      reminders: context.reminders,
      listeningState: context.listeningState,
    };
  }

  private publish(next: WorkspaceContext): void {
    this.context = Object.freeze({ ...next });
    this.lastRefreshedAt = new Date();

    for (const listener of this.listeners) {
      listener(this.context);
    }
  }

  private publishHealth(): void {
    const snapshot = this.getProviderHealth();

    for (const listener of this.healthListeners) {
      listener(snapshot);
    }
  }

  private resolveNow(): Date {
    return this.clockOverride ?? this.nowFn();
  }

  private resolvePollInterval(): number {
    const providerIntervals = this.providers
      .map((provider) => provider.pollIntervalMs)
      .filter((value): value is number => typeof value === 'number' && value > 0);

    if (providerIntervals.length === 0) {
      return this.pollIntervalMs;
    }

    return Math.min(this.pollIntervalMs, ...providerIntervals);
  }
}

function nowMs(): number {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

/** Convenience factory. */
export function createContextAggregator(
  providers: ContextProvider[],
  options: Omit<ContextAggregatorOptions, 'providers'> = {},
): ContextAggregator {
  return new ContextAggregator({ ...options, providers });
}
