import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AppStateStorage } from '../../../core/storage/app-state-storage';
import { TaskCategory } from '../../../models/task-category.model';
import { testResetScheduleProviders } from '../../../testing/reset-schedule-providers';
import { createState, createTask } from '../../../testing/test-data';
import { TaskPanelComponent } from './task-panel.component';

describe('TaskPanelComponent', () => {
  beforeEach(() => {
    // Replaces the real clock, otherwise the completed tasks are reset because their date is in the past.
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-22T10:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows open tasks first in their saved order, then completed tasks from first to last completed', async () => {
    // Arrange: the saved order is mixed on purpose, so every task that has to move really moves.
    const savedState = createState({
      lastResetCheck: '2026-12-22T09:30:00.000Z',
      dailies: [
        createTask({ id: 'completed-late', isCompleted: true, lastCompletedAt: '2026-12-22T09:00:00.000Z' }),
        createTask({ id: 'open-1' }),
        createTask({ id: 'completed-early', isCompleted: true, lastCompletedAt: '2026-12-22T08:00:00.000Z' }),
        createTask({ id: 'open-2' }),
      ],
    });
    TestBed.configureTestingModule({
      providers: [
        // Replaces localStorage: only returns the state above, saving does nothing.
        { provide: AppStateStorage, useValue: { load: async () => savedState, save: async () => {} } },
        ...testResetScheduleProviders,
      ],
    });

    // Act: open the panel of the dailies.
    const fixture = TestBed.createComponent(TaskPanelComponent);
    fixture.componentRef.setInput('category', 'dailies');
    // Loading is async: wait until it is finished, without moving the clock.
    await vi.advanceTimersByTimeAsync(0);

    // Assert
    const shownIds = fixture.componentInstance.taskList().map((task) => task.id);
    expect(shownIds).toEqual(['open-1', 'open-2', 'completed-early', 'completed-late']);
  });

  it.each<[TaskCategory, string, boolean, string | null]>([
    // Completed on 22/12, so it resets at 29/12 00:00 UTC: 6 days and 14 hours after now.
    ['rollings', 'completed', true, '6d 14h 0m'],
    ['rollings', 'open', false, null],
    ['dailies', 'completed', true, null],
  ])('%s: a task that is %s (%s) has the countdown %s', async (category, _description, isCompleted, expected) => {
    // Arrange
    const task = createTask({ isCompleted, lastCompletedAt: '2026-12-22T08:00:00.000Z' });
    const savedState = createState({ lastResetCheck: '2026-12-22T09:30:00.000Z', [category]: [task] });
    TestBed.configureTestingModule({
      providers: [
        { provide: AppStateStorage, useValue: { load: async () => savedState, save: async () => {} } },
        ...testResetScheduleProviders,
      ],
    });

    // Act
    const fixture = TestBed.createComponent(TaskPanelComponent);
    fixture.componentRef.setInput('category', category);
    await vi.advanceTimersByTimeAsync(0);

    // Assert
    expect(fixture.componentInstance.taskCountdown(task)).toBe(expected);
  });
});
