import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { TaskFormValue } from '../../../models/task-item.model';
import { TaskFormComponent } from './task-form.component';

describe('TaskFormComponent', () => {
  // The fixture holds the component together with its html.
  let fixture: ComponentFixture<TaskFormComponent>;
  let titleInput: HTMLInputElement;
  let submitButton: HTMLButtonElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(TaskFormComponent);
    // Wait until Angular has put the html on the page.
    await fixture.whenStable();

    // Search by what an element does and not by css class, so renaming a class does not break the tests.
    // querySelector returns the first match. The title is the first input in the form.
    titleInput = fixture.nativeElement.querySelector('input');
    submitButton = fixture.nativeElement.querySelector('button[type="submit"]');
  });

  // Does the same as a user who types a title.
  async function typeTitle(title: string): Promise<void> {
    titleInput.value = title;
    // Changing the value in code does not send an event, but Angular listens to it. So we send it ourselves.
    titleInput.dispatchEvent(new Event('input'));
    // Wait until Angular has validated the title and updated the button.
    await fixture.whenStable();
  }

  it.each(['', '   '])('cannot be saved when the title is "%s"', async (title) => {
    // Arrange: start from a valid title, so the button has to change from enabled to disabled.
    await typeTitle('valid title');
    expect(submitButton.disabled).toBe(false);

    // Act
    await typeTitle(title);

    // Assert
    expect(submitButton.disabled).toBe(true);
  });

  it('saves the title and notes when the title is valid', async () => {
    // Arrange: in the app, task-panel listens to the form with (save)="..." in its html.
    // There is no task-panel in this test, so the test has to listen itself.
    const savedValues: TaskFormValue[] = [];
    // componentInstance = the TaskFormComponent object itself, so this is its `save` output.
    const formComponent = fixture.componentInstance;
    // subscribe = "call this function every time save.emit(...) happens". Nothing is saved yet at this point.
    // `value` is what the form passes to emit, for example { title: 'new title', notes: '' }.
    formComponent.save.subscribe((value) => {
      savedValues.push(value);
    });

    // Act: the click calls onSubmit, which calls save.emit(...), which calls the function above.
    await typeTitle('new title');
    submitButton.click();

    // Assert: the form reported exactly one value. The notes are optional, so they may stay empty.
    expect(savedValues).toEqual([{ title: 'new title', notes: '' }]);
  });
});
