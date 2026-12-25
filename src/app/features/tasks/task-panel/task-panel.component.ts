import { Component, computed, inject, input } from '@angular/core';
import { TaskCategory } from '../../../models/task-category.model';
import { AppStateService } from '../../../core/state/app-state.service';
import { TaskRowComponent } from '../task-row/task-row.component';
import { CardComponent } from '../../../shared/card/card.component';

@Component({
  imports: [TaskRowComponent, CardComponent],
  selector: 'app-task-panel',
  styleUrl: './task-panel.component.css',
  templateUrl: './task-panel.component.html',
})
export class TaskPanelComponent {
  private readonly appstateService = inject(AppStateService);
  readonly category = input.required<TaskCategory>();
  readonly taskList = computed(() => this.appstateService.appState()[this.category()]);

  onToggle(id: string) {
    this.appstateService.toggleTask(id);
  }
}
