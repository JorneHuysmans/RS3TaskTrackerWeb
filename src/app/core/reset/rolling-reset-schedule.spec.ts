import { describe, it, expect } from 'vitest';

import { RollingResetSchedule } from './rolling-reset-schedule';
import { TaskItem } from '../../models/task-item.model';

describe('Rolling reset (reset cooldown days: 7)', () => {
  const schedule = new RollingResetSchedule(7);
  const task: TaskItem = {
    id: '1',
    title: 'test',
    notes: '',
    isCompleted: true,
    lastCompletedAt: null,
  };

  // The 'Z' after the date strings means UTC. Without it, Javascript reads the time as local time.

  // "now" represents a fictive time as if it was the time the user was using the app.
  // 21/12/2026 10:00:00 UTC, so 7 days ago is 14/12/2026
  const now = new Date('2026-12-21T10:00:00Z');

  // Rolling tasks only look at lastCompletedAt, so the value of lastCheck does not matter here.
  const lastCheck = now;

  it('resets when the task was completed more than 7 days ago', () => {
    const completedTask = { ...task, lastCompletedAt: '2026-12-13T23:59:59Z' };
    expect(schedule.shouldReset(completedTask, lastCheck, now)).toBe(true);
  });

  // Only the day counts, not the time: 14/12 23:59:59 is less than 7 x 24 hours ago, but it still resets.
  it('resets when the task was completed exactly 7 days ago, even late that day', () => {
    const completedTask = { ...task, lastCompletedAt: '2026-12-14T23:59:59Z' };
    expect(schedule.shouldReset(completedTask, lastCheck, now)).toBe(true);
  });

  it('does not reset when the task was completed less than 7 days ago', () => {
    const completedTask = { ...task, lastCompletedAt: '2026-12-15T00:00:00Z' };
    expect(schedule.shouldReset(completedTask, lastCheck, now)).toBe(false);
  });

  it('does not reset when the task is not completed', () => {
    const openTask = { ...task, isCompleted: false, lastCompletedAt: '2026-12-13T23:59:59Z' };
    expect(schedule.shouldReset(openTask, lastCheck, now)).toBe(false);
  });

  it('does not reset when the completion date is unknown', () => {
    expect(schedule.shouldReset(task, lastCheck, now)).toBe(false);
  });

  it('returns midnight UTC 7 days after the completion day as the next reset', () => {
    const completedTask = { ...task, lastCompletedAt: '2026-12-17T23:59:59Z' };
    expect(schedule.nextTaskReset(completedTask, now)).toEqual(new Date('2026-12-24T00:00:00Z'));
  });

  it('returns no next reset when the task is not completed', () => {
    const openTask = { ...task, isCompleted: false, lastCompletedAt: '2026-12-17T23:59:59Z' };
    expect(schedule.nextTaskReset(openTask, now)).toBeNull();
  });

  it('returns no next reset when the completion date is unknown', () => {
    expect(schedule.nextTaskReset(task, now)).toBeNull();
  });
});
