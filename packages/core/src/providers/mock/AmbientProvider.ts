import type {
  AttentionFocus,
  PresenceState,
  ReminderSummary,
  RotatingInfoItem,
  Task,
  WorkspaceAttentionMode,
} from '@jarvis/shared';

import { BaseProvider } from '../../context/BaseProvider.js';
import type { ProviderPatch } from '../../context/Provider.js';

/** Mock ambient mission-control data — tasks, presence, room, rotation. */
export class MockAmbientProvider extends BaseProvider {
  private userName = 'Pradeep';
  private presence: PresenceState = 'home';
  private tasks: Task[] | null = null;
  private attentionMode: WorkspaceAttentionMode = 'idle';
  private attentionFocus: AttentionFocus | undefined;
  private rotatingIndex = 0;

  constructor() {
    super({
      id: 'mock.ambient',
      name: 'Ambient Mission Control Mock',
      type: 'mock',
      mode: 'mock',
      capabilities: ['sensors', 'device'],
      version: '0.1.0',
      icon: 'A',
      pollIntervalMs: 120_000,
    });
  }

  setUserName(name: string): void {
    this.userName = name;
  }

  setPresence(presence: PresenceState): void {
    this.presence = presence;
  }

  setTasks(tasks: Task[]): void {
    this.tasks = tasks.map((task) => ({ ...task }));
  }

  simulateAttentionMeeting(): void {
    this.attentionMode = 'attention';
    this.attentionFocus = {
      type: 'meeting',
      headline: 'Meeting in 5 min',
      title: 'Design Review',
      subtitle: 'Microsoft Teams',
      actionLabel: 'Join Teams',
    };
  }

  clearAttention(): void {
    this.attentionMode = 'idle';
    this.attentionFocus = undefined;
  }

  cycleRotatingInfo(): RotatingInfoItem {
    const items = this.defaultRotatingInfo();
    this.rotatingIndex = (this.rotatingIndex + 1) % items.length;
    return items[this.rotatingIndex]!;
  }

  protected readPatch(now: Date): ProviderPatch {
    const tasks = this.getTasks(now);
    const rotatingInfo = this.defaultRotatingInfo();
    const activeRotation = [
      rotatingInfo[this.rotatingIndex % rotatingInfo.length]!,
      rotatingInfo[(this.rotatingIndex + 1) % rotatingInfo.length]!,
    ];

    return {
      userName: this.userName,
      room: {
        temperature: '24.6°C',
        humidity: '58%',
      },
      deviceIdentity: {
        name: 'Jarvis',
        platform: 'Raspberry Pi 5',
      },
      tasks,
      presence: this.presence,
      smartSuggestion: 'Leave in 20 min for your meeting.',
      rotatingInfo: activeRotation,
      attentionMode: this.attentionMode,
      ...(this.attentionFocus !== undefined ? { attentionFocus: this.attentionFocus } : {}),
      reminderSummary: this.defaultReminderSummary(),
      todaySummary: {
        meetings: 4,
        tasks: tasks.filter((task) => !task.completed).length,
        reminders: 2,
      },
    };
  }

  private getTasks(now: Date): Task[] {
    if (this.tasks) {
      return this.tasks.map((task) => ({ ...task }));
    }

    return [
      {
        id: 'task-proposal',
        title: 'Finish project proposal',
        priority: 'high',
        dueTime: formatTaskTime(now, 17, 0),
        completed: false,
      },
      {
        id: 'task-pr',
        title: 'Review PR',
        priority: 'normal',
        completed: false,
      },
      {
        id: 'task-groceries',
        title: 'Buy groceries',
        priority: 'low',
        dueTime: formatTaskTime(now, 18, 30),
        completed: false,
      },
    ];
  }

  private defaultReminderSummary(): ReminderSummary {
    return {
      dueToday: 2,
      overdue: 1,
    };
  }

  private defaultRotatingInfo(): RotatingInfoItem[] {
    return [
      {
        id: 'rotate-weather',
        category: 'weather',
        headline: 'Rain expected this evening.',
      },
      {
        id: 'rotate-commute',
        category: 'commute',
        headline: 'Traffic is light on your route.',
      },
      {
        id: 'rotate-github',
        category: 'github',
        headline: '2 open pull requests need review.',
      },
      {
        id: 'rotate-spotify',
        category: 'spotify',
        headline: 'Now playing — Ambient Focus playlist.',
      },
    ];
  }
}

function formatTaskTime(base: Date, hours: number, minutes: number): string {
  const date = new Date(base);
  date.setHours(hours, minutes, 0, 0);

  return date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export const mockAmbientProvider = new MockAmbientProvider();
