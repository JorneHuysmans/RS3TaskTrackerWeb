import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AppState } from '../../models/app-state.model';
import { testResetScheduleProviders } from '../../testing/reset-schedule-providers';
import { createState, createTask } from '../../testing/test-data';
import { AppStateStorage } from '../storage/app-state-storage';
import { AppStateService } from './app-state.service';
import { TaskCategory } from '../../models/task-category.model';

// Replaces localStorage: returns the state we choose and remembers everything that is saved.
class FakeAppStateStorage extends AppStateStorage {
  stateToLoad: AppState = createState();
  savedStates: AppState[] = [];

  async load(): Promise<AppState> {
    return this.stateToLoad;
  }
  async save(appState: AppState): Promise<void> {
    this.savedStates.push(appState);
  }
}

describe('AppStateService', () => {
  let storage: FakeAppStateStorage;

  beforeEach(() => {
    // Replaces the real clock and setInterval, so a test decides what time it is.
    vi.useFakeTimers();

    storage = new FakeAppStateStorage();
    TestBed.configureTestingModule({
      providers: [{ provide: AppStateStorage, useValue: storage }, ...testResetScheduleProviders],
    });
  });

  afterEach(() => {
    // Also stops the ticker of the service.
    vi.useRealTimers();
  });

  // Starts the service as if the user opens the app at the given time.
  async function openApp(now: string, savedState: AppState): Promise<AppStateService> {
    vi.setSystemTime(new Date(now));
    storage.stateToLoad = savedState;
    const service = TestBed.inject(AppStateService);
    // Loading is async: wait until it is finished, without moving the clock.
    await vi.advanceTimersByTimeAsync(0);
    return service;
  }

  it('resets and saves expired tasks when the app is opened', async () => {
    // Arrange: a daily completed yesterday, after which the app was closed.
    const daily = createTask({ isCompleted: true, lastCompletedAt: '2026-12-21T09:00:00.000Z' });
    const savedState = createState({ lastResetCheck: '2026-12-21T10:00:00.000Z', dailies: [daily] });

    // Act: open the app the next day.
    const service = await openApp('2026-12-22T10:00:00Z', savedState);

    // Assert
    expect(service.appState().dailies[0].isCompleted).toBe(false);
    expect(storage.savedStates.length).toBe(1);
    expect(storage.savedStates[0].dailies[0].isCompleted).toBe(false);
  });

  it('does not reset or save when no task is expired', async () => {
    // Arrange: a daily completed earlier today, after which the app was closed.
    const daily = createTask({ isCompleted: true, lastCompletedAt: '2026-12-22T08:00:00.000Z' });
    const savedState = createState({ lastResetCheck: '2026-12-22T09:00:00.000Z', dailies: [daily] });

    // Act: open the app the same day and leave it open for 5 seconds.
    const service = await openApp('2026-12-22T10:00:00Z', savedState);
    vi.advanceTimersByTime(5000);

    // Assert
    expect(service.appState().dailies[0].isCompleted).toBe(true);
    expect(storage.savedStates.length).toBe(0);
  });

  it('resets and saves the dailies when midnight UTC passes while the app is open', async () => {
    // Arrange: a completed daily, with the app open 2 seconds before midnight.
    const daily = createTask({ isCompleted: true, lastCompletedAt: '2026-12-21T22:00:00.000Z' });
    const savedState = createState({ lastResetCheck: '2026-12-21T23:00:00.000Z', dailies: [daily] });
    const service = await openApp('2026-12-21T23:59:58Z', savedState);
    // Still completed here, which proves that the ticker does the reset and not the loading.
    expect(service.appState().dailies[0].isCompleted).toBe(true);

    // Act: let 3 seconds pass, until 00:00:01.
    vi.advanceTimersByTime(3000);

    // Assert: saved once, not on every tick.
    expect(service.appState().dailies[0].isCompleted).toBe(false);
    expect(storage.savedStates.length).toBe(1);
  });

  it('sets lastCompletedAt when a task is checked and keeps it when the task is unchecked', async () => {
    // Arrange
    const daily = createTask({ id: 'daily' });
    const savedState = createState({ lastResetCheck: '2026-12-22T09:00:00.000Z', dailies: [daily] });
    const service = await openApp('2026-12-22T10:00:00Z', savedState);
    const checkedAt = '2026-12-22T10:00:00.000Z';

    // Act and assert: check the task.
    service.toggleTask('daily');
    expect(service.appState().dailies[0]).toMatchObject({ isCompleted: true, lastCompletedAt: checkedAt });

    // Act and assert: uncheck it 5 seconds later, so a new time would be noticed.
    vi.advanceTimersByTime(5000);
    service.toggleTask('daily');
    expect(service.appState().dailies[0]).toMatchObject({ isCompleted: false, lastCompletedAt: checkedAt });
  });

  it('moves a task to the end of its list when it is reopened', async () => {
    // Arrange
    const completed = { isCompleted: true, lastCompletedAt: '2026-12-22T08:00:00.000Z' };
    const savedState = createState({
      lastResetCheck: '2026-12-22T09:00:00.000Z',
      dailies: [createTask({ id: 'a', ...completed }), createTask({ id: 'b' }), createTask({ id: 'c' })],
      weeklies: [createTask({ id: 'd' }), createTask({ id: 'e' })],
    });
    const service = await openApp('2026-12-22T10:00:00Z', savedState);

    // Act
    service.toggleTask('a');

    // Assert: also saved, and the other list did not change.
    expect(service.appState().dailies.map((task) => task.id)).toEqual(['b', 'c', 'a']);
    expect(storage.savedStates[0].dailies.map((task) => task.id)).toEqual(['b', 'c', 'a']);
    expect(service.appState().weeklies.map((task) => task.id)).toEqual(['d', 'e']);
  });

  it('keeps the place of a task in its list when it is completed', async () => {
    // Arrange
    const savedState = createState({
      lastResetCheck: '2026-12-22T09:00:00.000Z',
      dailies: [createTask({ id: 'a' }), createTask({ id: 'b' })],
    });
    const service = await openApp('2026-12-22T10:00:00Z', savedState);

    // Act
    service.toggleTask('a');

    // Assert
    expect(service.appState().dailies.map((task) => task.id)).toEqual(['a', 'b']);
  });

  it('deletes only the given task and saves', async () => {
    // Arrange
    const daily1 = createTask({ id: 'delete' });
    const daily2 = createTask({ id: 'keep' });
    const savedState = createState({ lastResetCheck: '2026-12-22T09:00:00.000Z', dailies: [daily1, daily2] });
    const service = await openApp('2026-12-22T10:00:00Z', savedState);

    // Act: delete the task.
    service.deleteTask('delete');

    // Assert
    expect(service.appState().dailies.length).toBe(1);
    expect(service.appState().dailies[0]).toMatchObject({ id: 'keep' });
    expect(storage.savedStates.length).toBe(1);
    expect(storage.savedStates[0].dailies[0]).toMatchObject({ id: 'keep' });
  });

  it.each<TaskCategory>(['dailies', 'weeklies', 'monthlies', 'rollings'])(
    'adds a new task to %s and saves',
    async (category) => {
      // Arrange
      const task = createTask({ id: 'existing' });
      const savedState = createState({ lastResetCheck: '2026-12-22T09:00:00.000Z', [category]: [task] });
      const service = await openApp('2026-12-22T10:00:00Z', savedState);

      // Act
      service.addTask('new-task', 'a new task', category);

      // Assert
      expect(service.appState()[category].length).toBe(2);
      expect(service.appState()[category][0]).toMatchObject({ id: 'existing' });
      expect(service.appState()[category][1]).toMatchObject({
        title: 'new-task',
        notes: 'a new task',
        isCompleted: false,
        lastCompletedAt: null,
      });
      expect(storage.savedStates.length).toBe(1);
      expect(storage.savedStates[0][category][0]).toMatchObject({ id: 'existing' });
      expect(storage.savedStates[0][category][1]).toMatchObject({
        title: 'new-task',
        notes: 'a new task',
        isCompleted: false,
        lastCompletedAt: null,
      });
    },
  );

  it('edits only the title and notes of the given task and saves', async () => {
    // Arrange
    const daily1 = createTask({
      id: 'daily1',
      title: 'title of daily1',
      notes: 'notes of daily1',
      isCompleted: true,
      lastCompletedAt: '2026-12-22T08:00:00.000Z',
    });
    const daily2 = createTask({
      id: 'daily2',
      title: 'title of daily2',
      notes: 'notes of daily2',
      isCompleted: true,
      lastCompletedAt: '2026-12-22T08:00:00.000Z',
    });
    const savedState = createState({ lastResetCheck: '2026-12-22T09:00:00.000Z', dailies: [daily1, daily2] });
    const service = await openApp('2026-12-22T10:00:00Z', savedState);

    // Act
    service.editTask('daily1', 'new title of daily1', 'new notes of daily1');

    // Assert
    // Spreading: `...daily1` copies all properties of daily1 into a new object.
    // The properties after it replace the copied ones, because the last value wins.
    // So the order matters: with `...daily1` at the end, the old title and notes would win.
    // daily1 itself does not change.
    const editedDaily = { ...daily1, title: 'new title of daily1', notes: 'new notes of daily1' };
    expect(service.appState().dailies).toEqual([editedDaily, daily2]);
    expect(storage.savedStates.length).toBe(1);
    expect(storage.savedStates[0].dailies).toEqual([editedDaily, daily2]);
  });

  it('countTasks counts only the tasks of the given category', async () => {
    // Arrange: the weekly must not be counted.
    // Completed earlier on the day the app is opened, so nothing is reset.
    const completed = { isCompleted: true, lastCompletedAt: '2026-12-22T08:00:00.000Z' };
    const savedState = createState({
      lastResetCheck: '2026-12-22T09:00:00.000Z',
      dailies: [createTask({ id: 'd1', ...completed }), createTask({ id: 'd2' }), createTask({ id: 'd3' })],
      weeklies: [createTask({ id: 'w1', ...completed })],
    });
    const service = await openApp('2026-12-22T10:00:00Z', savedState);

    // Act and assert
    expect(service.countTasks(['dailies'])).toEqual({ completed: 1, total: 3 });
  });

  it('countTasks adds up the tasks of all given categories', async () => {
    // Arrange: a different number of tasks in every list, so a skipped or doubled list is noticed.
    // Completed earlier on the day the app is opened, so nothing is reset.
    const completed = { isCompleted: true, lastCompletedAt: '2026-12-22T08:00:00.000Z' };
    const savedState = createState({
      lastResetCheck: '2026-12-22T09:00:00.000Z',
      dailies: [createTask({ id: 'd1', ...completed })],
      weeklies: [createTask({ id: 'w1', ...completed }), createTask({ id: 'w2' })],
      monthlies: [createTask({ id: 'm1' }), createTask({ id: 'm2' }), createTask({ id: 'm3' })],
      rollings: [
        createTask({ id: 'r1', ...completed }),
        createTask({ id: 'r2', ...completed }),
        createTask({ id: 'r3' }),
        createTask({ id: 'r4' }),
      ],
    });
    const service = await openApp('2026-12-22T10:00:00Z', savedState);

    // Act
    const count = service.countTasks(['dailies', 'weeklies', 'monthlies', 'rollings']);

    // Assert
    expect(count).toEqual({ completed: 4, total: 10 });
  });

  it('countTasks returns 0 for an empty list', async () => {
    // Arrange
    const savedState = createState({ lastResetCheck: '2026-12-22T09:00:00.000Z' });
    const service = await openApp('2026-12-22T10:00:00Z', savedState);

    // Act and assert
    expect(service.countTasks(['dailies'])).toEqual({ completed: 0, total: 0 });
  });
});
