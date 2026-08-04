export type SchedulerCallback = () => void;

/**
 * Lightweight interval scheduler for provider polling.
 * Uses `setInterval` today; swappable later for adaptive / event-driven ticks.
 */
export class IntervalScheduler {
  private handle: ReturnType<typeof setInterval> | undefined;

  start(callback: SchedulerCallback, intervalMs: number): void {
    this.stop();

    if (intervalMs <= 0) {
      return;
    }

    this.handle = setInterval(callback, intervalMs);
  }

  stop(): void {
    if (this.handle !== undefined) {
      clearInterval(this.handle);
      this.handle = undefined;
    }
  }

  get isRunning(): boolean {
    return this.handle !== undefined;
  }
}
