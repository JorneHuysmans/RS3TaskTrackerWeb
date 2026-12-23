import { TaskItem } from '../../models/task-item.model';
import { addUtcDays, ResetSchedule, startOfUtcDay } from './reset-schedule';

export class RollingResetSchedule implements ResetSchedule {
  private _rollingCooldownDays: number;
  constructor(rollingCooldownDays: number) {
    this._rollingCooldownDays = rollingCooldownDays;
  }
  nextSharedReset(now: Date): Date | null {
    return null;
  }
  nextTaskReset(task: TaskItem, now: Date): Date | null {
    if(!task.isCompleted || task.lastCompletedAt === null){
        return null;
    }

    const completedDay = startOfUtcDay(new Date(task.lastCompletedAt));
    return addUtcDays(completedDay, this._rollingCooldownDays);
  }
  shouldReset(task: TaskItem, lastCheck: Date, now: Date): boolean {
    const nextReset = this.nextTaskReset(task, now);
    return nextReset !== null && now >= nextReset;
  }
}
