import { Component, computed, inject, input } from '@angular/core';
import { TaskCategory } from '../../../models/task-category.model';
import { AppStateService } from '../../../core/state/app-state.service';
import { TaskRowComponent } from '../task-row/task-row.component';
import { CardComponent } from '../../../shared/card/card.component';
import { TitleCasePipe } from '@angular/common';
import { CountdownComponent } from '../../../shared/countdown/countdown.component';
import { ResetService } from '../../../core/reset/reset.service';
import { formatCountdown } from '../../../shared/countdown/format-countdown';

@Component({
  imports: [TaskRowComponent, CardComponent, TitleCasePipe, CountdownComponent],
  selector: 'app-task-panel',
  styleUrl: './task-panel.component.css',
  templateUrl: './task-panel.component.html',
})
export class TaskPanelComponent {
  private readonly _appstateService = inject(AppStateService);
  private readonly _resetService = inject(ResetService);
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
  readonly countdown = computed(() => {
    const nextReset = this._resetService.nextSharedReset(this.category(), this._appstateService.now());
    if(nextReset === null){
      return null;
    }
    const timeTillReset = nextReset.getTime() - this._appstateService.now().getTime();
    return formatCountdown(timeTillReset);
  });

  onToggle(id: string) {
    this._appstateService.toggleTask(id);
  }
}
