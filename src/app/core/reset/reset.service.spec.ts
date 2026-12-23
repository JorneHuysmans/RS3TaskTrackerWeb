import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { AppState } from '../../models/app-state.model';
import { TaskItem } from '../../models/task-item.model';
import { DailyResetSchedule } from './daily-reset-schedule';
import { MonthlyResetSchedule } from './monthly-reset-schedule';
import { DayOfWeek } from './reset-schedule';
import { ResetService } from './reset.service';
import { RollingResetSchedule } from './rolling-reset-schedule';
import { WeeklyResetSchedule } from './weekly-reset-schedule';

// The exact reset moments (before, on and after midnight UTC) are covered by the schedule tests.
// These tests only check what happens to the state.
describe('ResetService', () => {
  let service: ResetService;

  beforeEach(() => {
    // TestBed is the test version of the providers in app.config.ts.
    TestBed.configureTestingModule({
      providers: [
        { provide: DailyResetSchedule, useValue: new DailyResetSchedule() },
        { provide: WeeklyResetSchedule, useValue: new WeeklyResetSchedule(DayOfWeek.Wednesday) },
        { provide: MonthlyResetSchedule, useValue: new MonthlyResetSchedule(1) },
        { provide: RollingResetSchedule, useValue: new RollingResetSchedule(7) },
      ],
    });
    service = TestBed.inject(ResetService);
  });

  function createCompletedTask(id: string, lastCompletedAt: string): TaskItem {
    return { id, title: 'test', notes: '', isCompleted: true, lastCompletedAt };
  }

  // Creates a state with one completed task in every category.
  function createState(lastResetCheck: string, lastCompletedAt: string): AppState {
    return {
      lastResetCheck,
      dailies: [createCompletedTask('daily', lastCompletedAt)],
      weeklies: [createCompletedTask('weekly', lastCompletedAt)],
      monthlies: [createCompletedTask('monthly', lastCompletedAt)],
      rollings: [createCompletedTask('rolling', lastCompletedAt)],
    };
  }

  it('resets the tasks of every category when all reset moments have passed', () => {
    // Completed on Wednesday 30/12/2026, last check one hour later. No reset moment in between.
    const lastCompletedAt = '2026-12-30T10:00:00.000Z';
    const state = createState('2026-12-30T11:00:00.000Z', lastCompletedAt);
    // Wednesday 06/01/2027: a new day, week and month, and 7 days after completion.
    const now = new Date('2027-01-06T10:00:00Z');

    const result = service.applyResets(state, now);

    expect(result.anyReset).toBe(true);
    // toMatchObject only checks the listed properties. lastCompletedAt must survive a reset.
    expect(result.state.dailies[0]).toMatchObject({ isCompleted: false, lastCompletedAt });
    expect(result.state.weeklies[0]).toMatchObject({ isCompleted: false, lastCompletedAt });
    expect(result.state.monthlies[0]).toMatchObject({ isCompleted: false, lastCompletedAt });
    expect(result.state.rollings[0]).toMatchObject({ isCompleted: false, lastCompletedAt });
    expect(result.state.lastResetCheck).toBe(now.toISOString());
  });

  it('only resets the dailies when no other reset moment has passed', () => {
    // From Monday 21/12/2026 to Tuesday 22/12/2026: only a new day has started.
    const state = createState('2026-12-21T10:00:00.000Z', '2026-12-21T09:00:00.000Z');
    const now = new Date('2026-12-22T10:00:00Z');

    const result = service.applyResets(state, now);

    expect(result.anyReset).toBe(true);
    expect(result.state.dailies[0].isCompleted).toBe(false);
    expect(result.state.weeklies[0].isCompleted).toBe(true);
    expect(result.state.monthlies[0].isCompleted).toBe(true);
    expect(result.state.rollings[0].isCompleted).toBe(true);
  });

  it('keeps the same lists but updates the last reset check when nothing has to reset', () => {
    // Tuesday 22/12/2026, one hour after the last check.
    const state = createState('2026-12-22T09:00:00.000Z', '2026-12-22T08:00:00.000Z');
    const now = new Date('2026-12-22T10:00:00Z');

    const result = service.applyResets(state, now);

    expect(result.anyReset).toBe(false);
    // toBe checks for the same object, so the UI doesn't see a new list every second.
    expect(result.state.dailies).toBe(state.dailies);
    expect(result.state.weeklies).toBe(state.weeklies);
    expect(result.state.monthlies).toBe(state.monthlies);
    expect(result.state.rollings).toBe(state.rollings);
    expect(result.state.lastResetCheck).toBe(now.toISOString());
  });

  it('does not change the original state', () => {
    const state = createState('2026-12-30T11:00:00.000Z', '2026-12-30T10:00:00.000Z');
    // structuredClone makes a full copy, including the lists and tasks inside.
    const originalState = structuredClone(state);

    const result = service.applyResets(state, new Date('2027-01-06T10:00:00Z'));

    expect(state).toEqual(originalState);
    // A signal only notices a change when it receives a new object.
    expect(result.state).not.toBe(state);
  });
});
