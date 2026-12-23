import { describe, it, expect } from 'vitest';

import { WeeklyResetSchedule } from './weekly-reset-schedule';
import { TaskItem } from '../../models/task-item.model';
import { DayOfWeek } from './reset-schedule';

describe('Weekly reset (reset day: Wednesday)', () => {
  const schedule = new WeeklyResetSchedule(DayOfWeek.Wednesday);
  const task: TaskItem = {
    id: '1',
    title: 'test',
    notes: '',
    isCompleted: true,
    lastCompletedAt: null,
  };

  // The 'Z' after the date strings means UTC. Without it, Javascript reads the time as local time.

  // "now" represents a fictive time as if it was the time the user was using the app.
  // Monday 21/12/2026 10:00:00 UTC, so most recent Wednesday is 16/12/2026
  const now = new Date('2026-12-21T10:00:00Z');

  it('resets when the last check was before the most recent reset day at midnight UTC', () => {
    // 15/12/2026 23:59:59 UTC
    const lastCheck = new Date('2026-12-15T23:59:59Z');
    expect(schedule.shouldReset(task, lastCheck, now)).toBe(true);
  });

  it('resets when the last check was exactly on the most recent reset day at midnight UTC', () => {
    // 16/12/2026 00:00:00 UTC
    const lastCheck = new Date('2026-12-16T00:00:00Z');
    expect(schedule.shouldReset(task, lastCheck, now)).toBe(true);
  });

  it('does not reset when the last check was after the most recent reset day at midnight UTC', () => {
    // 16/12/2026 00:00:01 UTC
    const lastCheck = new Date('2026-12-16T00:00:01Z');
    expect(schedule.shouldReset(task, lastCheck, now)).toBe(false);
  });

  it('returns next reset day at midnight UTC as the next reset', () => {
    expect(schedule.nextSharedReset(now)).toEqual(new Date('2026-12-23T00:00:00Z'));
  });
});
