import { TaskItem } from '../../models/task-item.model';
import { addUtcMonths, ResetSchedule } from './reset-schedule';

export class MonthlyResetSchedule implements ResetSchedule {
  private _resetDate: number;
  constructor(resetDate: number) {
    this._resetDate = resetDate;
  }
  nextSharedReset(now: Date): Date | null {
    return addUtcMonths(this.lastReset(now), 1);
  }
  nextTaskReset(task: TaskItem, now: Date): Date | null {
    return null;
  }
  shouldReset(task: TaskItem, lastCheck: Date, now: Date): boolean {
    return lastCheck <= this.lastReset(now);
  }
  private lastReset(now: Date): Date {
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), this._resetDate, 0, 0, 0));
  }
}
