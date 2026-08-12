import {
  deviceHealthLabel,
  formatEventDuration,
  formatEventTime,
  getNextEvent,
  voiceStateLabel,
} from '@jarvis/core';
import { AmbientLabel, greetingForPeriod } from '@jarvis/ui';

import { useWorkspaceContext } from '@/runtime';

import {
  BellIcon,
  CalendarIcon,
  CarIcon,
  DeviceIcon,
  FolderIcon,
  GlobeIcon,
  HomeTempIcon,
  LightbulbIcon,
  PersonIcon,
  WaveformIcon,
  WeatherIcon,
} from './icons.js';
import { weekNumber } from './weekNumber.js';
import styles from './CommandLayout.module.css';

const MAX_TASKS = 4;

function formatCommandDate(date: Date): string {
  const weekday = date.toLocaleDateString(undefined, { weekday: 'long' });
  const dayMonth = date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'long',
  });
  return `${weekday}, ${dayMonth}`;
}

function splitClock(date: Date): { time: string; period: string } {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const hour12 = hours % 12 || 12;
  const period = hours >= 12 ? 'PM' : 'AM';
  return {
    time: `${hour12}:${String(minutes).padStart(2, '0')}`,
    period,
  };
}

function presenceLabel(presence: string): string {
  switch (presence) {
    case 'home':
      return 'Home';
    case 'away':
      return 'Away';
    case 'detected':
      return 'Detected';
    default:
      return presence;
  }
}

function humidityLabel(humidity: string): string {
  const trimmed = humidity.trim();
  if (/humidity/i.test(trimmed)) {
    return trimmed;
  }
  return `${trimmed} Humidity`;
}

function connectivityValue(status: string): string {
  switch (status) {
    case 'online':
      return 'ONLINE';
    case 'limited':
      return 'LIMITED';
    default:
      return 'OFFLINE';
  }
}

/**
 * Command / information-dense ambient layout.
 * Presentation only — reads WorkspaceContext, never providers.
 */
export function CommandLayoutContent() {
  const context = useWorkspaceContext();
  const {
    now,
    periodOfDay,
    userName,
    upcomingEvents,
    weather,
    room,
    tasks,
    reminderSummary,
    smartSuggestion,
    rotatingInfo,
    connectivity,
    listeningState,
    presence,
    device,
    deviceIdentity,
    attentionMode,
    attentionFocus,
  } = context;

  const greeting = greetingForPeriod(periodOfDay);
  const clock = splitClock(now);
  const nextEvent = getNextEvent(upcomingEvents, now);
  const visibleTasks = tasks.filter((task) => !task.completed).slice(0, MAX_TASKS);

  const trafficHint =
    rotatingInfo.find((item) => item.category === 'traffic' || item.category === 'commute')
      ?.headline ?? 'Light traffic';

  /** Presentation placeholder — WorkspaceContext has no projects model yet. */
  const projectsFinishingToday = 1;

  const nextEventMeta = nextEvent
    ? {
        time: formatEventTime(nextEvent.startsAt),
        where: nextEvent.platform ?? nextEvent.location,
        duration: formatEventDuration(nextEvent),
      }
    : null;

  return (
    <div className={styles.root} data-layout="command" data-testid="command-layout">
      <header className={styles.header}>
        <div className={styles.greetingBlock}>
          <h1 className={styles.greeting}>
            {greeting}
            {userName ? (
              <>
                , <span className={styles.greetingName}>{userName}</span>
              </>
            ) : null}
          </h1>
        </div>

        <div className={styles.clockBlock}>
          <div className={styles.timeRow}>
            <p className={styles.time}>{clock.time}</p>
            <span className={styles.period}>{clock.period}</span>
          </div>
          <p className={styles.dateLine}>{formatCommandDate(now)}</p>
          <p className={styles.weekLine}>Week {weekNumber(now)}</p>
        </div>
      </header>

      <section className={styles.card} aria-label="Next event">
        <CalendarIcon className={styles.cardIcon} style={{ color: 'var(--cmd-calendar)' }} />
        <div className={styles.cardBody}>
          <p className={styles.sectionLabel} style={{ color: 'var(--cmd-calendar)' }}>
            Next
          </p>
          {nextEvent && nextEventMeta ? (
            <>
              <h2 className={styles.cardTitle}>{nextEvent.title}</h2>
              <p className={styles.cardMeta}>
                <span className={styles.metaAccent} style={{ color: 'var(--cmd-calendar)' }}>
                  {nextEventMeta.time}
                </span>
                {nextEventMeta.where ? ` · ${nextEventMeta.where}` : ''}
                {nextEventMeta.duration ? ` · ${nextEventMeta.duration}` : ''}
              </p>
            </>
          ) : (
            <>
              <h2 className={styles.cardTitle}>Nothing upcoming</h2>
              <p className={styles.cardMeta}>Your schedule is clear.</p>
            </>
          )}
        </div>
      </section>

      <section className={styles.envGrid} aria-label="Environment">
        <article className={styles.envCard}>
          <div className={styles.envHeader}>
            <p className={styles.sectionLabel} style={{ color: 'var(--cmd-outdoor)' }}>
              Outdoor
            </p>
            <WeatherIcon style={{ color: 'var(--cmd-outdoor)', fontSize: '1.25rem' }} />
          </div>
          <p className={styles.envValue}>{weather.temperature.replace(/C$/i, '').trim()}</p>
          <p className={styles.envDetail}>{weather.condition}</p>
        </article>

        <article className={styles.envCard}>
          <div className={styles.envHeader}>
            <p className={styles.sectionLabel} style={{ color: 'var(--cmd-room)' }}>
              Room
            </p>
            <HomeTempIcon style={{ color: 'var(--cmd-room)', fontSize: '1.25rem' }} />
          </div>
          <p className={styles.envValue}>{room.temperature.replace(/C$/i, '').trim()}</p>
          <p className={styles.envDetail}>{humidityLabel(room.humidity)}</p>
        </article>
      </section>

      <section className={styles.todayGrid} aria-label="Today">
        <article className={styles.panel}>
          <div className={styles.panelHeader}>
            <p className={styles.sectionLabel} style={{ color: 'var(--cmd-tasks)' }}>
              Today&apos;s Tasks
            </p>
          </div>
          <div className={styles.taskList}>
            {visibleTasks.length > 0 ? (
              visibleTasks.map((task) => (
                <div key={task.id} className={styles.taskRow}>
                  <span className={styles.taskMarker} aria-hidden="true">
                    □
                  </span>
                  <p className={styles.taskTitle}>{task.title}</p>
                  {task.dueTime ? (
                    <p className={styles.taskTime}>{task.dueTime}</p>
                  ) : (
                    <span />
                  )}
                </div>
              ))
            ) : (
              <p className={styles.cardMeta}>No tasks for today.</p>
            )}
          </div>
          <button type="button" className={styles.addTask} disabled title="Coming soon">
            + Add Task
          </button>
        </article>

        <article className={styles.panel}>
          <div className={styles.panelHeader}>
            <BellIcon style={{ color: 'var(--cmd-reminders)', fontSize: '1.05rem' }} />
            <p className={styles.sectionLabel} style={{ color: 'var(--cmd-reminders)' }}>
              Reminders
            </p>
          </div>
          <div className={styles.statStack}>
            <div className={styles.statBlock}>
              <p className={styles.statValue}>{reminderSummary.dueToday}</p>
              <p className={styles.statLabel}>Due today</p>
            </div>
            <div className={styles.statBlock}>
              <p className={styles.statValue}>{reminderSummary.overdue}</p>
              <p className={styles.statLabel}>Overdue</p>
            </div>
          </div>
        </article>

        <article className={styles.panel}>
          <div className={styles.panelHeader}>
            <FolderIcon style={{ color: 'var(--cmd-projects)', fontSize: '1.05rem' }} />
            <p className={styles.sectionLabel} style={{ color: 'var(--cmd-projects)' }}>
              Today&apos;s Projects
            </p>
          </div>
          <div className={styles.statStack}>
            <div className={styles.statBlock}>
              <p className={styles.statValue}>{projectsFinishingToday}</p>
              <p className={styles.statLabel}>Finishing today</p>
            </div>
          </div>
        </article>
      </section>

      <section className={styles.contextStrip} aria-label="Contextual information">
        <div className={styles.contextItem}>
          <LightbulbIcon style={{ flexShrink: 0 }} />
          <span>{smartSuggestion}</span>
        </div>
        <div className={styles.contextItem}>
          <CarIcon style={{ flexShrink: 0 }} />
          <span>{trafficHint}</span>
        </div>
      </section>

      <footer className={styles.statusBar} aria-label="System status">
        <div className={styles.statusItem}>
          <GlobeIcon style={{ color: 'var(--cmd-online)', fontSize: '1.05rem', flexShrink: 0 }} />
          <div className={styles.statusCopy}>
            <p className={styles.statusLabel} style={{ color: 'var(--cmd-online)' }}>
              {connectivityValue(connectivity.status)}
            </p>
            <p className={styles.statusValue}>
              {connectivity.status === 'online' && connectivity.latencyMs != null
                ? `${connectivity.latencyMs} ms`
                : connectivity.status}
            </p>
          </div>
        </div>

        <div className={styles.statusItem}>
          <WaveformIcon
            style={{ color: 'var(--cmd-listening)', fontSize: '1.05rem', flexShrink: 0 }}
          />
          <div className={styles.statusCopy}>
            <p className={styles.statusLabel} style={{ color: 'var(--cmd-listening)' }}>
              Listening
            </p>
            <p className={styles.statusValue}>{voiceStateLabel(listeningState)}</p>
          </div>
        </div>

        <div className={styles.statusItem}>
          <PersonIcon
            style={{ color: 'var(--cmd-presence)', fontSize: '1.05rem', flexShrink: 0 }}
          />
          <div className={styles.statusCopy}>
            <p className={styles.statusLabel} style={{ color: 'var(--cmd-presence)' }}>
              Presence
            </p>
            <p className={styles.statusValue}>{presenceLabel(presence)}</p>
          </div>
        </div>

        <div className={styles.statusItem}>
          <DeviceIcon style={{ color: 'var(--cmd-device)', fontSize: '1.05rem', flexShrink: 0 }} />
          <div className={styles.statusCopy}>
            <p className={styles.statusLabel} style={{ color: 'var(--cmd-device)' }}>
              {deviceIdentity.name}
            </p>
            <p className={styles.statusValue}>{deviceHealthLabel(device.health)}</p>
            <p className={styles.statusDetail}>{deviceIdentity.platform}</p>
          </div>
        </div>
      </footer>

      {attentionMode === 'attention' && attentionFocus ? (
        <div className={styles.attention} data-testid="command-attention">
          <div className={styles.attentionInner}>
            <AmbientLabel>{attentionFocus.headline}</AmbientLabel>
            <h2 className={styles.cardTitle} style={{ fontSize: 'clamp(2rem, 6cqw, 3.5rem)' }}>
              {attentionFocus.title}
            </h2>
            {attentionFocus.subtitle ? (
              <p className={styles.cardMeta}>{attentionFocus.subtitle}</p>
            ) : null}
            {attentionFocus.actionLabel ? (
              <p className={styles.cardMeta}>{attentionFocus.actionLabel}</p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
