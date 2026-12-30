import { afterNextRender, Component, ElementRef, input, linkedSignal, output, viewChild } from '@angular/core';
import { TaskFormValue } from '../../../models/task-item.model';
import { form, FormField, required, validate } from '@angular/forms/signals';
import { IconComponent } from '../../../shared/icon/icon.component';

@Component({
  imports: [FormField, IconComponent],
  selector: 'app-task-form',
  styleUrl: './task-form.component.css',
  templateUrl: './task-form.component.html',
})
export class TaskFormComponent {
  // false = add a new task, true = edit an existing one: other layout and other buttons.
  isEditing = input(false);
  initialTitle = input('');
  initialNotes = input('');
  // linkedSignal = a signal that takes its value from other signals, but can also be changed afterwards.
  // - signal: reads the inputs only once, before Angular has filled them in. The form would always start empty.
  // - computed: follows the inputs, but is read-only, so the user could not type in the form.
  // - linkedSignal: does both. It starts with the values of the inputs and the form can write to it.
  // When an input changes later, the model starts again from the new values.
  taskFormModel = linkedSignal<TaskFormValue>(() => ({
    title: this.initialTitle(),
    notes: this.initialNotes(),
  }));
  taskForm = form(this.taskFormModel, (path) => {
    required(path.title);
    validate(path.title, (title) =>
      // returning an object means there is an error, null means it is valid.
      title.value().trim() === '' ? { kind: 'blank' } : null,
    );
  });
  save = output<TaskFormValue>();
  // The form only reports what the user wants, task-panel closes the form or deletes the task.
  cancelForm = output<void>();
  // Only used while editing.
  deleteTask = output<void>();

  // The element with #titleInput in the html. Both layouts have one, but only one of them is on the page.
  private readonly _titleInput = viewChild<ElementRef<HTMLInputElement>>('titleInput');

  constructor() {
    // Puts the cursor in the title when the form opens. Enter and Escape only work when the focus is in the form.
    // afterNextRender waits until the html is on the page, before that there is no input to focus.
    afterNextRender(() => this._titleInput()?.nativeElement.focus());
  }

  onSubmit(event: Event) {
    event.preventDefault();
    this.save.emit(this.taskFormModel());
  }
}
