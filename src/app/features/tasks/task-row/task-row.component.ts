import { Component, input, output } from '@angular/core';
import { TaskItem } from '../../../models/task-item.model';
import { IconComponent } from '../../../shared/icon/icon.component';

@Component({
  imports: [IconComponent],
  selector: 'app-task-row',
  styleUrl: './task-row.component.css',
  templateUrl: './task-row.component.html',
})
export class TaskRowComponent {
  readonly taskItem = input.required<TaskItem>();
  readonly toggle = output<string>();
  readonly edit = output<string>();

  onTaskClick() {
    this.toggle.emit(this.taskItem().id);
  }
  onEditClick() {
    this.edit.emit(this.taskItem().id);
  }
}
