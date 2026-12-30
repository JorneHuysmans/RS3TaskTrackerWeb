import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AppStateStorage } from '../../../core/storage/app-state-storage';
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
});
