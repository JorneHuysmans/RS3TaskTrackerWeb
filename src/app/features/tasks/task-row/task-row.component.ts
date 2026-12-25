import { Component, input, output } from '@angular/core';
import { TaskItem } from '../../../models/task-item.model';

@Component({
  imports: [],
  selector: 'app-task-row',
  styleUrl: './task-row.component.css',
  templateUrl: './task-row.component.html',
})
export class TaskRowComponent {
  readonly taskItem = input.required<TaskItem>();
  readonly toggle = output<string>();

  onClick(){
    this.toggle.emit(this.taskItem().id);
  }
}
