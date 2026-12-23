import { TaskItem } from '../../models/task-item.model';
import { addUtcDays, ResetSchedule } from './reset-schedule';

export class DailyResetSchedule implements ResetSchedule {
  nextSharedReset(now: Date): Date | null {
    return addUtcDays(this.lastReset(now), 1);
  }
  nextTaskReset(task: TaskItem, now: Date): Date | null {
    return null;
  }
  shouldReset(task: TaskItem, lastCheck: Date, now: Date): boolean {
    return lastCheck <= this.lastReset(now);
  }
  private lastReset(now: Date): Date {
    // A Date is just a number of milliseconds and doesn't remember that it is UTC.
    // Date.UTC returns that number for 00:00 UTC, new Date() turns it into a Date.
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  }
}
