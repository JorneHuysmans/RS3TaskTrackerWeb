import { Provider } from '@angular/core';

import { DailyResetSchedule } from '../core/reset/daily-reset-schedule';
import { MonthlyResetSchedule } from '../core/reset/monthly-reset-schedule';
import { DayOfWeek } from '../core/reset/reset-schedule';
import { RollingResetSchedule } from '../core/reset/rolling-reset-schedule';
import { WeeklyResetSchedule } from '../core/reset/weekly-reset-schedule';

// Only used by tests.
// Not shared with app.config.ts on purpose: the dates in the tests depend on these values,
// so changing a reset day in the app should not break the tests.
export const testResetScheduleProviders: Provider[] = [
  { provide: DailyResetSchedule, useValue: new DailyResetSchedule() },
  { provide: WeeklyResetSchedule, useValue: new WeeklyResetSchedule(DayOfWeek.Wednesday) },
  { provide: MonthlyResetSchedule, useValue: new MonthlyResetSchedule(1) },
  { provide: RollingResetSchedule, useValue: new RollingResetSchedule(7) },
];
