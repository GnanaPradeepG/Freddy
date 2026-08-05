import { createMockDebugController } from '@jarvis/core';
import {
  getRenderableWidgets,
  type ProviderHealth,
  type ProviderStatus,
} from '@jarvis/shared';
import { greetingForPeriod } from '@jarvis/ui';
import { useMemo } from 'react';

import { useWorkspaceRuntime } from '@/runtime';
import { defaultWorkspaceFrame } from '@/workspace/defaultWorkspaceFrame';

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

/**
 * Internal Developer Console — inspect WorkspaceContext + provider health.
 * Mount only under `import.meta.env.DEV`.
 */
export function DevConsole({ open, onClose }: DevConsoleProps) {
  const runtime = useWorkspaceRuntime();
  const { context, providerHealth, lastRefreshedAt, setSimulateListening, aggregator } =
    runtime;

  const debug = useMemo(() => createMockDebugController(aggregator), [aggregator]);

  const widgetCount = useMemo(
    () => getRenderableWidgets(defaultWorkspaceFrame).length,
    [],
  );

  const greeting = greetingForPeriod(context.periodOfDay);
  const profileLabel = defaultWorkspaceFrame.deviceProfile;

  const run = async (action: () => Promise<unknown>) => {
    setSimulateListening(false);
    await action();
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
