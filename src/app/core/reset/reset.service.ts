import { inject, Injectable } from '@angular/core';
import { DailyResetSchedule } from './daily-reset-schedule';
import { WeeklyResetSchedule } from './weekly-reset-schedule';
import { MonthlyResetSchedule } from './monthly-reset-schedule';
import { RollingResetSchedule } from './rolling-reset-schedule';
import { ResetSchedule } from './reset-schedule';
import { AppState } from '../../models/app-state.model';
import { TaskItem } from '../../models/task-item.model';
import { TaskCategory } from '../../models/task-category.model';

@Injectable({ providedIn: 'root' })
export class ResetService {
  private readonly dailyResetSchedule = inject(DailyResetSchedule);
  private readonly weeklyResetSchedule = inject(WeeklyResetSchedule);
  private readonly monthlyResetSchedule = inject(MonthlyResetSchedule);
  private readonly rollingResetSchedule = inject(RollingResetSchedule);

  // Equivalent of Dictionary in C#
  private readonly schedules: Record<TaskCategory, ResetSchedule> = {
    dailies: this.dailyResetSchedule,
    weeklies: this.weeklyResetSchedule,
    monthlies: this.monthlyResetSchedule,
    rollings: this.rollingResetSchedule 
  }

  applyResets(state: AppState, now: Date): { state: AppState; anyReset: boolean } {
    const lastCheck = new Date(state.lastResetCheck);

    const dailies = this.resetTasks(state.dailies, this.dailyResetSchedule, lastCheck, now);
    const weeklies = this.resetTasks(state.weeklies, this.weeklyResetSchedule, lastCheck, now);
    const monthlies = this.resetTasks(state.monthlies, this.monthlyResetSchedule, lastCheck, now);
    const rollings = this.resetTasks(state.rollings, this.rollingResetSchedule, lastCheck, now);

    const anyReset =
      dailies !== state.dailies ||
      weeklies !== state.weeklies ||
      monthlies !== state.monthlies ||
      rollings !== state.rollings;

    return {
      state: { ...state, dailies, weeklies, monthlies, rollings, lastResetCheck: now.toISOString() },
      anyReset,
    };
  }
  nextSharedReset(category: TaskCategory, now: Date): Date | null {
    return this.schedules[category].nextSharedReset(now);
  }
  nextTaskReset(category: TaskCategory, task: TaskItem, now: Date): Date | null {
    return this.schedules[category].nextTaskReset(task, now);
  }
  private resetTasks(tasks: TaskItem[], resetSchedule: ResetSchedule, lastCheck: Date, now: Date): TaskItem[] {
    // Create a variable which holds a function to be reused in this scope.
    // The function checks whether a task needs to be reset or not.
    const needsReset = (task: TaskItem) => task.isCompleted && resetSchedule.shouldReset(task, lastCheck, now);

    // Return the same list when nothing changes, so the UI doesn't see a new list every second.
    if (!tasks.some(needsReset)) {
      return tasks;
    }

    return tasks.map((task) => (needsReset(task) ? { ...task, isCompleted: false } : task));
  }

}
