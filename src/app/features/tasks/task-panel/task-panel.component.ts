import { Component, computed, inject, input } from '@angular/core';
import { TaskCategory } from '../../../models/task-category.model';
import { AppStateService } from '../../../core/state/app-state.service';
import { TaskRowComponent } from '../task-row/task-row.component';
import { CardComponent } from '../../../shared/card/card.component';
import { TitleCasePipe } from '@angular/common';
import { CountdownComponent } from '../../../shared/countdown/countdown.component';

@Component({
  imports: [TaskRowComponent, CardComponent, TitleCasePipe, CountdownComponent],
  selector: 'app-task-panel',
  styleUrl: './task-panel.component.css',
  templateUrl: './task-panel.component.html',
})
export class TaskPanelComponent {
  private readonly appstateService = inject(AppStateService);
  readonly category = input.required<TaskCategory>();
  readonly taskList = computed(() => {
    const list = [...this.appstateService.appState()[this.category()]];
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

  onToggle(id: string) {
    this.appstateService.toggleTask(id);
  }
}
