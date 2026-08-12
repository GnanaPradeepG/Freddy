import { createMockDebugController } from '@jarvis/core';
import {
  getRenderableWidgets,
  type InstalledProvider,
  type ProviderHealth,
  type ProviderStatus,
} from '@jarvis/shared';
import { greetingForPeriod } from '@jarvis/ui';
import { useMemo, useState } from 'react';

import { LayoutSelector } from '@/layouts';
import { DisplayIntentControls } from '@/layouts/DisplayIntentControls';
import { useWorkspaceRuntime } from '@/runtime';
import { useResolvedDisplayIntent } from '@/shared/display/useResolvedDisplayIntent';
import { useDashboardPreferences } from '@/shared/stores/dashboard-preferences';
import { useAdaptiveWorkspaceFrame } from '@/workspace/useAdaptiveWorkspaceFrame';

import styles from './DevConsole.module.css';

export interface DevConsoleProps {
  open: boolean;
  onClose: () => void;
}

function statusClass(status: ProviderStatus): string {
  switch (status) {
    case 'healthy':
      return styles.statusHealthy ?? '';
    case 'degraded':
      return styles.statusDegraded ?? '';
    case 'down':
      return styles.statusDown ?? '';
    default:
      return styles.statusUnknown ?? '';
  }
}

function statusEmoji(status: ProviderStatus): string {
  switch (status) {
    case 'healthy':
      return '🟢';
    case 'degraded':
      return '🟡';
    case 'down':
      return '🔴';
    default:
      return '⚪';
  }
}

function formatTimestamp(value: Date | string | null | undefined): string {
  if (!value) {
    return '—';
  }

  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  return date.toLocaleString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    month: 'short',
    day: 'numeric',
  });
}

function formatDuration(ms: number | null): string {
  if (ms === null) {
    return '—';
  }

  return `${ms} ms`;
}

function connectionLabel(state: ProviderHealth['connectionState']): string {
  switch (state) {
    case 'connected':
      return 'connected';
    case 'connecting':
      return 'connecting';
    case 'error':
      return 'error';
    default:
      return 'disconnected';
  }
}

function ProviderRow({ health }: { health: ProviderHealth }) {
  const capabilities =
    health.capabilities.length > 0 ? health.capabilities.join(', ') : '—';

  return (
    <li className={styles.providerItem}>
      <div className={styles.providerMeta}>
        <span className={styles.providerName}>
          {statusEmoji(health.status)} {health.name}
        </span>
        <div className={styles.providerGrid}>
          <span className={styles.providerDetail}>
            <span className={styles.providerKey}>Type</span> {health.type}
          </span>
          <span className={styles.providerDetail}>
            <span className={styles.providerKey}>Mode</span> {health.mode}
          </span>
          <span className={styles.providerDetail}>
            <span className={styles.providerKey}>Capabilities</span> {capabilities}
          </span>
          <span className={styles.providerDetail}>
            <span className={styles.providerKey}>Health</span> {health.status}
          </span>
          <span className={styles.providerDetail}>
            <span className={styles.providerKey}>Connection</span>{' '}
            {connectionLabel(health.connectionState)}
          </span>
          <span className={styles.providerDetail}>
            <span className={styles.providerKey}>Last Refresh</span>{' '}
            {formatTimestamp(health.lastRefreshAt ?? health.lastUpdated)}
          </span>
          <span className={styles.providerDetail}>
            <span className={styles.providerKey}>Refresh Duration</span>{' '}
            {formatDuration(health.refreshDurationMs ?? health.latency)}
          </span>
          <span className={styles.providerDetail}>
            <span className={styles.providerKey}>Id</span> {health.id}
          </span>
        </div>
        {health.error ? (
          <span className={styles.providerDetail}>{health.error}</span>
        ) : null}
      </div>
      <span className={`${styles.statusDot} ${statusClass(health.status)}`} />
    </li>
  );
}

function statusLabel(provider: InstalledProvider): string {
  if (!provider.enabled) {
    return 'disabled';
  }

  return connectionLabel(provider.connectionState);
}

function InstalledProviderCard({
  provider,
  busy,
  onRefresh,
  onReconnect,
  onDisable,
  onEnable,
}: {
  provider: InstalledProvider;
  busy: boolean;
  onRefresh: () => void;
  onReconnect: () => void;
  onDisable: () => void;
  onEnable: () => void;
}) {
  const capabilities =
    provider.capabilities.length > 0 ? provider.capabilities.join(', ') : '—';

  return (
    <li className={styles.installedCard}>
      <div className={styles.installedHeader}>
        <span className={styles.installedIcon} aria-hidden="true">
          {provider.icon}
        </span>
        <div className={styles.providerMeta}>
          <span className={styles.providerName}>{provider.name}</span>
          <span className={styles.providerDetail}>
            v{provider.version} · {provider.id}
          </span>
        </div>
        <span className={`${styles.statusDot} ${statusClass(provider.health)}`} />
      </div>

      <div className={styles.providerGrid}>
        <span className={styles.providerDetail}>
          <span className={styles.providerKey}>Status</span> {statusLabel(provider)}
        </span>
        <span className={styles.providerDetail}>
          <span className={styles.providerKey}>Health</span> {provider.health}
        </span>
        <span className={styles.providerDetail}>
          <span className={styles.providerKey}>Capabilities</span> {capabilities}
        </span>
        <span className={styles.providerDetail}>
          <span className={styles.providerKey}>Last Refresh</span>{' '}
          {formatTimestamp(provider.lastSync)}
        </span>
      </div>

      {provider.error ? (
        <span className={styles.providerDetail}>{provider.error}</span>
      ) : null}

      <div className={styles.installedActions}>
        <button
          type="button"
          className={styles.actionButton}
          disabled={busy || !provider.enabled}
          onClick={onRefresh}
        >
          Refresh
        </button>
        <button
          type="button"
          className={styles.actionButton}
          disabled={busy || !provider.enabled}
          onClick={onReconnect}
        >
          Reconnect
        </button>
        {provider.enabled ? (
          <button
            type="button"
            className={styles.actionButton}
            disabled={busy}
            onClick={onDisable}
          >
            Disable
          </button>
        ) : (
          <button
            type="button"
            className={styles.actionButton}
            disabled={busy}
            onClick={onEnable}
          >
            Enable
          </button>
        )}
      </div>
    </li>
  );
}

/**
 * Internal Developer Console — inspect WorkspaceContext + provider health.
 * Mount only under `import.meta.env.DEV`.
 */
export function DevConsole({ open, onClose }: DevConsoleProps) {
  const runtime = useWorkspaceRuntime();
  const {
    context,
    providerHealth,
    installedProviders,
    providerManager,
    lastRefreshedAt,
    setSimulateListening,
    aggregator,
  } = runtime;

  const layoutId = useDashboardPreferences((state) => state.layoutId);
  const { displayIntent, carouselEnabled, carouselIntervalMs } = useResolvedDisplayIntent();
  const frame = useAdaptiveWorkspaceFrame(displayIntent);
  const debug = useMemo(() => createMockDebugController(aggregator), [aggregator]);
  const [busyId, setBusyId] = useState<string | null>(null);

  const widgetCount = useMemo(
    () => getRenderableWidgets(frame).length,
    [frame],
  );

  const greeting = greetingForPeriod(context.periodOfDay);
  const profileLabel = frame.deviceProfile;

  const run = async (action: () => Promise<unknown>) => {
    setSimulateListening(false);
    await action();
  };

  const runProvider = async (id: string, action: () => Promise<unknown>) => {
    setSimulateListening(false);
    setBusyId(id);
    try {
      await action();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className={styles.overlay} aria-hidden={!open}>
      <div
        className={`${styles.backdrop} ${open ? styles.backdropOpen : ''}`}
        onClick={onClose}
      />
      <aside
        className={`${styles.panel} ${open ? styles.panelOpen : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Jarvis Developer Console"
        {...(!open ? { inert: true } : {})}
      >
        <header className={styles.header}>
          <div className={styles.titleBlock}>
            <h2 className={styles.title}>Developer Console</h2>
            <p className={styles.subtitle}>Jarvis runtime · development only</p>
          </div>
          <button type="button" className={styles.closeButton} onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>

        <div className={styles.body}>
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Display Profile</h3>
            <p className={styles.hint}>
              Presentation intent drives typography hierarchy and wall carousel
              behavior. Auto resolves from viewport and device hints.
            </p>
            <DisplayIntentControls />
            <div className={styles.rows}>
              <div className={styles.row}>
                <span className={styles.label}>Effective Intent</span>
                <span className={styles.value}>{displayIntent}</span>
              </div>
              <div className={styles.row}>
                <span className={styles.label}>Carousel</span>
                <span className={styles.value}>
                  {carouselEnabled ? `on · ${Math.round(carouselIntervalMs / 1000)}s primary` : 'off'}
                </span>
              </div>
            </div>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Dashboard Layout</h3>
            <p className={styles.hint}>
              Presentation only — both layouts share WorkspaceContext. Preference
              persists locally.
            </p>
            <LayoutSelector />
            <div className={styles.rows}>
              <div className={styles.row}>
                <span className={styles.label}>Active Layout</span>
                <span className={styles.value}>{layoutId}</span>
              </div>
            </div>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Workspace Context</h3>
            <div className={styles.rows}>
              <div className={styles.row}>
                <span className={styles.label}>Workspace Profile</span>
                <span className={styles.value}>{profileLabel}</span>
              </div>
              <div className={styles.row}>
                <span className={styles.label}>Current Time</span>
                <span className={styles.value}>{context.currentTime}</span>
              </div>
              <div className={styles.row}>
                <span className={styles.label}>Current Date</span>
                <span className={styles.value}>{context.currentDate}</span>
              </div>
              <div className={styles.row}>
                <span className={styles.label}>Period Of Day</span>
                <span className={styles.value}>{context.periodOfDay}</span>
              </div>
              <div className={styles.row}>
                <span className={styles.label}>Greeting</span>
                <span className={styles.value}>{greeting}</span>
              </div>
              <div className={styles.row}>
                <span className={styles.label}>Theme</span>
                <span className={styles.value}>{context.theme}</span>
              </div>
              <div className={styles.row}>
                <span className={styles.label}>Animation Intensity</span>
                <span className={styles.value}>{context.animationIntensity}</span>
              </div>
              <div className={styles.row}>
                <span className={styles.label}>Listening State</span>
                <span className={styles.value}>{context.listeningState}</span>
              </div>
              <div className={styles.row}>
                <span className={styles.label}>Status Message</span>
                <span className={styles.value}>{context.statusMessage}</span>
              </div>
              <div className={styles.row}>
                <span className={styles.label}>Internet Status</span>
                <span className={styles.value}>{context.internetStatus}</span>
              </div>
              <div className={styles.row}>
                <span className={styles.label}>Weather</span>
                <span className={styles.value}>
                  {context.weather.temperature} {context.weather.condition}
                  {context.weather.location ? ` · ${context.weather.location}` : ''}
                </span>
              </div>
              <div className={styles.row}>
                <span className={styles.label}>Current Widget Count</span>
                <span className={styles.value}>{widgetCount}</span>
              </div>
              <div className={styles.row}>
                <span className={styles.label}>Context Refresh</span>
                <span className={styles.value}>{formatTimestamp(lastRefreshedAt)}</span>
              </div>
            </div>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Upcoming Events</h3>
            {context.upcomingEvents.length === 0 ? (
              <p className={styles.hint}>No upcoming events</p>
            ) : (
              <ul className={styles.list}>
                {context.upcomingEvents.map((event) => (
                  <li key={event.id} className={styles.eventItem}>
                    <div className={styles.providerMeta}>
                      <span className={styles.providerName}>{event.title}</span>
                      <span className={styles.providerDetail}>
                        {formatTimestamp(event.startsAt)}
                        {event.location ? ` · ${event.location}` : ''}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Reminders</h3>
            {context.reminders.length === 0 ? (
              <p className={styles.hint}>No reminders</p>
            ) : (
              <ul className={styles.list}>
                {context.reminders.map((reminder) => (
                  <li key={reminder.id} className={styles.eventItem}>
                    <div className={styles.providerMeta}>
                      <span className={styles.providerName}>{reminder.title}</span>
                      <span className={styles.providerDetail}>
                        {reminder.priority}
                        {reminder.dueAt ? ` · ${formatTimestamp(reminder.dueAt)}` : ''}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Installed Providers</h3>
            <p className={styles.hint}>
              Manage enable, disable, refresh, and reconnect. Disabled providers are
              ignored by ContextAggregator.
            </p>
            <ul className={styles.list}>
              {installedProviders.map((provider) => (
                <InstalledProviderCard
                  key={provider.id}
                  provider={provider}
                  busy={busyId === provider.id}
                  onRefresh={() =>
                    void runProvider(provider.id, () => providerManager.refresh(provider.id))
                  }
                  onReconnect={() =>
                    void runProvider(provider.id, () =>
                      providerManager.reconnect(provider.id),
                    )
                  }
                  onDisable={() =>
                    void runProvider(provider.id, () => providerManager.disable(provider.id))
                  }
                  onEnable={() =>
                    void runProvider(provider.id, () => providerManager.enable(provider.id))
                  }
                />
              ))}
            </ul>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Provider Lifecycle</h3>
            <p className={styles.hint}>
              Registry view — name, type, capabilities, health, refresh, connection.
            </p>
            <ul className={styles.list}>
              {providerHealth.map((health) => (
                <ProviderRow key={health.id} health={health} />
              ))}
            </ul>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Debug Actions</h3>
            <p className={styles.hint}>Mutates mock providers only.</p>
            <div className={styles.actions}>
              <button
                type="button"
                className={styles.actionButton}
                onClick={() => void run(() => debug.refreshContext())}
              >
                Refresh Context
              </button>
              <button
                type="button"
                className={styles.actionButton}
                onClick={() => void run(() => debug.toggleListeningState())}
              >
                Toggle Listening
              </button>
              <button
                type="button"
                className={styles.actionButton}
                onClick={() => void run(() => debug.cyclePeriodOfDay())}
              >
                Cycle Period
              </button>
              <button
                type="button"
                className={styles.actionButton}
                onClick={() => void run(() => debug.clearClockOverride())}
              >
                Clear Clock Override
              </button>
              <button
                type="button"
                className={styles.actionButton}
                onClick={() => void run(() => debug.simulateOffline())}
              >
                Simulate Offline
              </button>
              <button
                type="button"
                className={styles.actionButton}
                onClick={() => void run(() => debug.simulateOnline())}
              >
                Simulate Online
              </button>
              <button
                type="button"
                className={styles.actionButton}
                onClick={() => void run(() => debug.simulateUpcomingMeeting())}
              >
                Simulate Meeting
              </button>
              <button
                type="button"
                className={styles.actionButton}
                onClick={() => void run(() => debug.clearEvents())}
              >
                Clear Events
              </button>
              <button
                type="button"
                className={styles.actionButton}
                onClick={() => void run(() => debug.resetEvents())}
              >
                Reset Events
              </button>
              <button
                type="button"
                className={styles.actionButton}
                onClick={() => void run(() => debug.randomizeWeather())}
              >
                Randomize Weather
              </button>
            </div>
          </section>

          <p className={styles.hint}>
            Toggle with <span className={styles.kbd}>⌘⇧J</span> /{' '}
            <span className={styles.kbd}>Ctrl⇧J</span>
          </p>
        </div>
      </aside>
    </div>
  );
}
