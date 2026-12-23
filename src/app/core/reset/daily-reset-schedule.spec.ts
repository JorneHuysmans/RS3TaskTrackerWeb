import { describe, expect, it } from 'vitest';

import { createTask } from '../../testing/test-data';
import { DailyResetSchedule } from './daily-reset-schedule';

describe('Daily reset', () => {
  const schedule = new DailyResetSchedule();
  const task = createTask({ isCompleted: true });

  // The 'Z' after the date strings means UTC. Without it, Javascript reads the time as local time.

  // "now" represents a fictive time as if it was the time the user was using the app.
  // 15/01/2026 10:00:00 UTC
  const now = new Date('2026-01-15T10:00:00Z');

  it('resets when the last check was before midnight UTC today', () => {
    // 14/01/2026 23:59:59 UTC
    const lastCheck = new Date('2026-01-14T23:59:59Z');
    expect(schedule.shouldReset(task, lastCheck, now)).toBe(true);
  });

  it('resets when the last check was exactly at midnight UTC today', () => {
    // 15/01/2026 00:00:00 UTC
    const lastCheck = new Date('2026-01-15T00:00:00Z');
    expect(schedule.shouldReset(task, lastCheck, now)).toBe(true);
  });

  it('does not reset when the last check was after midnight UTC today', () => {
    // 15/01/2026 00:00:01 UTC
    const lastCheck = new Date('2026-01-15T00:00:01Z');
    expect(schedule.shouldReset(task, lastCheck, now)).toBe(false);
  });

  it('returns midnight UTC tomorrow as the next reset', () => {
    expect(schedule.nextSharedReset(now)).toEqual(new Date('2026-01-16T00:00:00Z'));
  });
});
