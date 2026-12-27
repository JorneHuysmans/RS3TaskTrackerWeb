import { Component, output, signal } from '@angular/core';
import { TaskFormValue } from '../../../models/task-item.model';
import { form, FormField, required, validate } from '@angular/forms/signals';

@Component({
  imports: [FormField],
  selector: 'app-task-form',
  styleUrl: './task-form.component.css',
  templateUrl: './task-form.component.html',
})
export class TaskFormComponent {
  taskFormModel = signal<TaskFormValue>({
    title: '',
    notes: '',
  });
  taskForm = form(this.taskFormModel, (path) => {
    required(path.title);
    validate(path.title, (title) =>
      // returning an object means there is an error, null means it is valid.
      title.value().trim() === '' ? { kind: 'blank' } : null,
    );
  });
  save = output<TaskFormValue>();
  
  onSubmit(event: Event) {
    event.preventDefault();
    this.save.emit(this.taskFormModel());
  }
}
