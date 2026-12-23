import { TaskItem } from '../../models/task-item.model';

// Only exist at compile time: no instanceof and no inject() possible.
// Polymorphism works normally.
export interface ResetSchedule {
  nextSharedReset(now: Date): Date | null;
  nextTaskReset(task: TaskItem, now: Date): Date | null;
  shouldReset(task: TaskItem, lastCheck: Date, now: Date): boolean;
}

export function addUtcDays(date: Date, days: number): Date {
  // setUTCDate (see below) changes the existing object, so work on a copy.
  const result = new Date(date);
  // always use the UTC methods: setDate uses local time and can be an hour off around summer time changes.
  // overflow is handled automatically: January 32 becomes February 1.
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

export function addUtcMonths(date: Date, months: number): Date {
  // setUTCMonth (see below) changes the existing object, so work on a copy.
  const result = new Date(date);
  result.setUTCMonth(result.getUTCMonth() + months);
  return result;
}

export function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

// Same numbering as Date.getUTCDay(): Sunday = 0
export const DayOfWeek = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
} as const;

// Union of all values in the DayOfWeek object: 0 | 1 | 2 | 3 | 4 | 5 | 6.
// Derived from the object, so a value added there is automatically included here.
export type DayOfWeek = (typeof DayOfWeek)[keyof typeof DayOfWeek];
