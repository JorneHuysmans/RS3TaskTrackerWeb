import { describe, it, expect } from 'vitest';

import { MonthlyResetSchedule } from './monthly-reset-schedule';
import { TaskItem } from '../../models/task-item.model';

describe('Monthly reset (reset date: 1st of the month)', () => {
  const schedule = new MonthlyResetSchedule(1);
  const task: TaskItem = {
    id: '1',
    title: 'test',
    notes: '',
    isCompleted: true,
    lastCompletedAt: null
  };

  // The 'Z' after the date strings means UTC. Without it, Javascript reads the time as local time.

  // "now" represents a fictive time as if it was the time the user was using the app.
  // Monday 21/12/2026 10:00:00 UTC
  const now = new Date('2026-12-21T10:00:00Z');

  it('resets when the last check was before the most recent reset date at midnight UTC', () => {
    const lastCheck = new Date('2026-11-30T23:59:59Z');
    expect(schedule.shouldReset(task, lastCheck, now)).toBe(true);
  });

  it('resets when the last check was exactly on the most recent reset date at midnight UTC', () => {
    const lastCheck = new Date('2026-12-01T00:00:00Z');
    expect(schedule.shouldReset(task,lastCheck, now)).toBe(true);
  });

  it('does not reset when the last check was after the most recent reset date at midnight UTC', () => {
    const lastCheck = new Date('2026-12-01T00:00:01Z');
    expect(schedule.shouldReset(task, lastCheck, now)).toBe(false);
  });

  it('returns next reset date at midnight UTC as the next reset', () => {
    expect(schedule.nextSharedReset(now)).toEqual(new Date('2027-01-01T00:00:00Z'));
  });
});
