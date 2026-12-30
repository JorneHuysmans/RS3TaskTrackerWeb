import { Component, computed, inject, input, signal } from '@angular/core';
import { TitleCasePipe } from '@angular/common';

import { TaskCategory } from '../../../models/task-category.model';
import { AppStateService } from '../../../core/state/app-state.service';
import { TaskRowComponent } from '../task-row/task-row.component';
import { CardComponent } from '../../../shared/card/card.component';
import { CountdownComponent } from '../../../shared/countdown/countdown.component';
import { ResetService } from '../../../core/reset/reset.service';
import { formatCountdown } from '../../../shared/countdown/format-countdown';
import { TaskFormValue, TaskItem } from '../../../models/task-item.model';
import { TaskFormComponent } from '../task-form/task-form.component';
import { ProgressBarComponent } from '../../../shared/progress-bar/progress-bar.component';

@Component({
  imports: [TaskRowComponent, CardComponent, TitleCasePipe, CountdownComponent, TaskFormComponent, ProgressBarComponent],
  selector: 'app-task-panel',
  styleUrl: './task-panel.component.css',
  templateUrl: './task-panel.component.html',
})
export class TaskPanelComponent {
  private readonly _appstateService = inject(AppStateService);
  private readonly _resetService = inject(ResetService);
  readonly isLoaded = this._appstateService.isLoaded;
  isAddingNewTask = signal(false);
  // The id of the task that is being edited, null = none. It holds one id, so only one row can be open.
  editingTaskId = signal<string | null>(null);
  readonly category = input.required<TaskCategory>();
  readonly taskList = computed(() => {
    const list = [...this._appstateService.appState()[this.category()]];
    list.sort((a, b) => {
      if (a.isCompleted && !b.isCompleted) {
        return 1;
      } else if (!a.isCompleted && b.isCompleted) {
        return -1;
      }
      // both are not completed so keep original order.
      if (!a.isCompleted) {
        return 0;
      }
      // ?? '' -> failsafe if a task that is completed would not have a lastCompletedAt value
      return (a.lastCompletedAt ?? '').localeCompare(b.lastCompletedAt ?? '');
    });
    return list;
  });
  readonly countdown = computed(() =>
    this.formatTimeUntil(this._resetService.nextSharedReset(this.category(), this._appstateService.now())),
  );
  readonly taskCount = computed(() => this._appstateService.countTasks([this.category()]));

  // Only completed rollings have their own reset, for all other tasks this is null.
  taskCountdown(task: TaskItem): string | null {
    return this.formatTimeUntil(this._resetService.nextTaskReset(this.category(), task, this._appstateService.now()));
  }

  onToggle(id: string) {
    this._appstateService.toggleTask(id);
  }

  onEdit(id: string) {
    this.editingTaskId.set(id);
  }

  onSaveEdit(id: string, taskFormValue: TaskFormValue) {
    this._appstateService.editTask(id, taskFormValue.title.trim(), taskFormValue.notes.trim());
    this.editingTaskId.set(null);
  }

  onCancelEdit() {
    this.editingTaskId.set(null);
  }

  onDeleteTask(id: string) {
    this._appstateService.deleteTask(id);
    this.editingTaskId.set(null);
  }

  onOpenAddTaskForm() {
    this.isAddingNewTask.set(true);
  }

  onCancelAddTask() {
    this.isAddingNewTask.set(false);
  }

  onAddTask(taskFormValue: TaskFormValue) {
    this._appstateService.addTask(taskFormValue.title.trim(), taskFormValue.notes.trim(), this.category());
    this.isAddingNewTask.set(false);
  }

  // Used by both countdowns: the one next to the title and the one in a completed rolling.
  private formatTimeUntil(reset: Date | null): string | null {
    return reset === null ? null : formatCountdown(reset.getTime() - this._appstateService.now().getTime());
  }
}
