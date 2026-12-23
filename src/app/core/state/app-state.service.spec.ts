import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AppState } from '../../models/app-state.model';
import { testResetScheduleProviders } from '../../testing/reset-schedule-providers';
import { createState, createTask } from '../../testing/test-data';
import { AppStateStorage } from '../storage/app-state-storage';
import { AppStateService } from './app-state.service';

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
});
