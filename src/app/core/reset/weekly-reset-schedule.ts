import { TaskItem } from '../../models/task-item.model';
import { addUtcDays, DayOfWeek, ResetSchedule } from './reset-schedule';

export class WeeklyResetSchedule implements ResetSchedule {
  private _resetDay: DayOfWeek;

  constructor(resetDay: DayOfWeek) {
    this._resetDay = resetDay;
  }
  nextSharedReset(now: Date): Date | null {
    return addUtcDays(this.lastReset(now), 7);
  }
  nextTaskReset(task: TaskItem, now: Date): Date | null {
    return null;
  }
  shouldReset(task: TaskItem, lastCheck: Date, now: Date): boolean {
    return lastCheck <= this.lastReset(now);
  }
  private lastReset(now: Date): Date {
    // we start to look from now
    let lastResetDate = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
    );
    // as long as reset date is not the day of weekly reset we subtract 1 day
    while (lastResetDate.getUTCDay() !== this._resetDay) {
      lastResetDate = addUtcDays(lastResetDate, -1);
    }
    return lastResetDate;
  }
}
