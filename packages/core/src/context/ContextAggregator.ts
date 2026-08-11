import type { ListeningState, ProviderHealth, WorkspaceContext } from '@jarvis/shared';

import {
  animationIntensityForPeriod,
  detectPeriodOfDay,
} from '../ambient/periodOfDay.js';
import { deriveStatusMessage } from '../ambient/statusMessage.js';
import { IntervalScheduler } from '../scheduler/IntervalScheduler.js';
import { formatCurrentDate, formatCurrentTime, formatCompactDate } from '../time/formatTime.js';

import type { Provider, ProviderPatch } from './Provider.js';
import { createProviderRegistry, type ProviderRegistry } from './ProviderRegistry.js';
import type { ProviderSettings } from './ProviderSettings.js';
import { createEmptyWorkspaceContext, finalizeWorkspaceContext } from './WorkspaceContext.js';

export interface AggregateOptions {
  /** Override the clock instant (tests / seeded demos). */
  now?: Date;
  /** Override device listening when the UI simulates presence. */
  listeningState?: ListeningState;
}

export interface ContextAggregatorOptions {
  /**
   * Provider registry — preferred integration surface.
   * When omitted, a registry is created from `providers`.
   */
  registry?: ProviderRegistry;
  /**
   * Convenience seed list. Ignored when `registry` is provided.
   * @deprecated Prefer constructing a {@link ProviderRegistry}.
   */
  providers?: Provider[];
  /**
   * Optional enable/disable state. Disabled providers are skipped during
   * connect, poll, and aggregation.
   */
  settings?: ProviderSettings;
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
 * - Initializes / connects providers via {@link ProviderRegistry}
 * - Requests updates (poll and/or push)
 * - Merges provider patches into one immutable WorkspaceContext
 * - Tracks ProviderHealth for diagnostics
 * - Notifies subscribers when data changes
 *
 * The UI never talks to providers — only to this aggregator.
 * Concrete vendor classes are invisible here — only the Provider interface.
 */
export class ContextAggregator {
  private readonly registry: ProviderRegistry;
  private readonly settings: ProviderSettings | undefined;
  private readonly pollIntervalMs: number;
  private readonly nowFn: () => Date;
  private readonly listeners = new Set<ContextListener>();
  private readonly healthListeners = new Set<ProviderHealthListener>();
  private readonly scheduler = new IntervalScheduler();
  private readonly pushUnsubscribers: Array<() => void> = [];

  private context: WorkspaceContext;
  private running = false;
  private refreshInFlight: Promise<WorkspaceContext> | null = null;
  private lastRefreshedAt: Date | null = null;
  private clockOverride: Date | null = null;

  constructor(options: ContextAggregatorOptions = {}) {
    this.registry =
      options.registry ?? createProviderRegistry(options.providers ?? []);
    this.settings = options.settings;
    this.pollIntervalMs = options.pollIntervalMs ?? DEFAULT_POLL_MS;
    this.nowFn = options.now ?? (() => new Date());
    this.context = options.initialContext ?? createEmptyWorkspaceContext(this.nowFn());
  }

  /** Underlying provider registry. */
  getRegistry(): ProviderRegistry {
    return this.registry;
  }

  /** Optional provider settings used to skip disabled providers. */
  getSettings(): ProviderSettings | undefined {
    return this.settings;
  }

  /** Current immutable snapshot. */
  getContext(): Readonly<WorkspaceContext> {
    return this.context;
  }

  /** Registered providers (read-only). */
  getProviders(): readonly Provider[] {
    return this.registry.getAll();
  }

  /** Latest health snapshot for every registered provider. */
  getProviderHealth(): readonly ProviderHealth[] {
    return this.registry.getHealth();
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

  /** Initialize, connect, perform an initial refresh, and begin polling. */
  async start(): Promise<Readonly<WorkspaceContext>> {
    if (this.running) {
      return this.context;
    }

    this.running = true;

    await this.registry.initializeAll();
    await Promise.all(
      this.getActiveProviders().map((provider) => Promise.resolve(provider.connect())),
    );

    for (const provider of this.getActiveProviders()) {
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

  /** Stop polling, push subscriptions, and disconnect providers. */
  stop(): void {
    if (!this.running) {
      return;
    }

    this.running = false;
    this.scheduler.stop();

    for (const unsubscribe of this.pushUnsubscribers.splice(0)) {
      unsubscribe();
    }

    void this.registry.disconnectAll();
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
    const providers = this.getActiveProviders();
    const patches = await Promise.all(
      providers.map((provider) => this.refreshProvider(provider, now)),
    );

    this.publishHealth();
    const merged = this.mergePatches(now, patches, options.listeningState);
    return finalizeWorkspaceContext(merged);
  }

  /** Registered providers that are currently enabled for aggregation. */
  getActiveProviders(): readonly Provider[] {
    return this.registry.getAll().filter((provider) => this.isProviderEnabled(provider.id));
  }

  private isProviderEnabled(id: string): boolean {
    return this.settings?.isEnabled(id) ?? true;
  }

  private async refreshProvider(provider: Provider, now: Date): Promise<ProviderPatch> {
    try {
      return await Promise.resolve(provider.refresh(now));
    } catch {
      // Provider.health() already records the failure; keep aggregation resilient.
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
    | 'periodOfDay'
    | 'theme'
    | 'animationIntensity'
    | 'statusMessage'
    | 'todaySummary'
    | 'reminderSummary'
    | 'smartSuggestion'
    | 'compactDate'
  > &
    Partial<
      Pick<
        WorkspaceContext,
        | 'periodOfDay'
        | 'theme'
        | 'animationIntensity'
        | 'statusMessage'
        | 'todaySummary'
        | 'reminderSummary'
        | 'smartSuggestion'
        | 'compactDate'
      >
    > {
    let currentTime = formatCurrentTime(now);
    let currentDate = formatCurrentDate(now);
    let compactDate = formatCompactDate(now);
    let userName = this.context.userName;
    let weather = this.context.weather;
    let room = this.context.room;
    let connectivity = this.context.connectivity;
    let internetStatus = this.context.internetStatus;
    let device = this.context.device;
    let deviceIdentity = this.context.deviceIdentity;
    let upcomingEvents = this.context.upcomingEvents;
    let reminders = this.context.reminders;
    let reminderSummary = this.context.reminderSummary;
    let tasks = this.context.tasks;
    let todaySummary = this.context.todaySummary;
    let smartSuggestion = this.context.smartSuggestion;
    let listeningState = this.context.listeningState;
    let presence = this.context.presence;
    let rotatingInfo = this.context.rotatingInfo;
    let attentionMode = this.context.attentionMode;
    let attentionFocus = this.context.attentionFocus;

    for (const patch of patches) {
      if (patch.currentTime !== undefined) {
        currentTime = patch.currentTime;
      }
      if (patch.currentDate !== undefined) {
        currentDate = patch.currentDate;
      }
      if (patch.compactDate !== undefined) {
        compactDate = patch.compactDate;
      }
      if (patch.userName !== undefined) {
        userName = patch.userName;
      }
      if (patch.weather !== undefined) {
        weather = patch.weather;
      }
      if (patch.room !== undefined) {
        room = patch.room;
      }
      if (patch.connectivity !== undefined) {
        connectivity = patch.connectivity;
      }
      if (patch.internetStatus !== undefined) {
        internetStatus = patch.internetStatus;
      }
      if (patch.device !== undefined) {
        device = patch.device;
      }
      if (patch.deviceIdentity !== undefined) {
        deviceIdentity = patch.deviceIdentity;
      }
      if (patch.upcomingEvents !== undefined) {
        upcomingEvents = patch.upcomingEvents;
      }
      if (patch.reminders !== undefined) {
        reminders = patch.reminders;
      }
      if (patch.reminderSummary !== undefined) {
        reminderSummary = patch.reminderSummary;
      }
      if (patch.tasks !== undefined) {
        tasks = patch.tasks;
      }
      if (patch.todaySummary !== undefined) {
        todaySummary = patch.todaySummary;
      }
      if (patch.smartSuggestion !== undefined) {
        smartSuggestion = patch.smartSuggestion;
      }
      if (patch.listeningState !== undefined) {
        listeningState = patch.listeningState;
      }
      if (patch.presence !== undefined) {
        presence = patch.presence;
      }
      if (patch.rotatingInfo !== undefined) {
        rotatingInfo = patch.rotatingInfo;
      }
      if (patch.attentionMode !== undefined) {
        attentionMode = patch.attentionMode;
      }
      if (patch.attentionFocus !== undefined) {
        attentionFocus = patch.attentionFocus;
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
      compactDate,
      periodOfDay,
      ...(userName !== undefined ? { userName } : {}),
      weather,
      room,
      connectivity,
      internetStatus,
      device,
      deviceIdentity,
      upcomingEvents,
      reminders,
      reminderSummary,
      tasks,
      todaySummary,
      smartSuggestion,
      listeningState,
      presence,
      rotatingInfo,
      attentionMode,
      ...(attentionFocus !== undefined ? { attentionFocus } : {}),
      theme: periodOfDay,
      animationIntensity: animationIntensityForPeriod(periodOfDay),
      statusMessage: deriveStatusMessage({ now, upcomingEvents, reminders }),
    };
  }

  private contextToPatch(context: WorkspaceContext): ProviderPatch {
    return {
      currentTime: context.currentTime,
      currentDate: context.currentDate,
      compactDate: context.compactDate,
      ...(context.userName !== undefined ? { userName: context.userName } : {}),
      weather: context.weather,
      room: context.room,
      connectivity: context.connectivity,
      internetStatus: context.internetStatus,
      device: context.device,
      deviceIdentity: context.deviceIdentity,
      upcomingEvents: context.upcomingEvents,
      reminders: context.reminders,
      reminderSummary: context.reminderSummary,
      tasks: context.tasks,
      todaySummary: context.todaySummary,
      smartSuggestion: context.smartSuggestion,
      listeningState: context.listeningState,
      presence: context.presence,
      rotatingInfo: context.rotatingInfo,
      attentionMode: context.attentionMode,
      ...(context.attentionFocus !== undefined ? { attentionFocus: context.attentionFocus } : {}),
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
    const providerIntervals = this.getActiveProviders()
      .map((provider) => provider.pollIntervalMs)
      .filter((value): value is number => typeof value === 'number' && value > 0);

    if (providerIntervals.length === 0) {
      return this.pollIntervalMs;
    }

    return Math.min(this.pollIntervalMs, ...providerIntervals);
  }
}

/** Convenience factory. */
export function createContextAggregator(
  providers: Provider[],
  options: Omit<ContextAggregatorOptions, 'providers' | 'registry'> = {},
): ContextAggregator {
  return new ContextAggregator({
    ...options,
    registry: createProviderRegistry(providers),
  });
}
