import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { AppStateStorage } from './core/storage/app-state-storage';
import { LocalStorageAppStateStorage } from './core/storage/local-storage-app-state-storage';
import { DailyResetSchedule } from './core/reset/daily-reset-schedule';
import { WeeklyResetSchedule } from './core/reset/weekly-reset-schedule';
import { MonthlyResetSchedule } from './core/reset/monthly-reset-schedule';
import { DayOfWeek } from './core/reset/reset-schedule';
import { RollingResetSchedule } from './core/reset/rolling-reset-schedule';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Turns on the router with our routes.
    // withComponentInputBinding: the router passes the data of a route to the inputs of its page with the same name.
    // e.g. data: { categories: [...] } goes to categories = input() in tasks-page.
    provideRouter(routes, withComponentInputBinding()),
    { provide: AppStateStorage, useClass: LocalStorageAppStateStorage },
    { provide: DailyResetSchedule, useValue: new DailyResetSchedule() },
    { provide: WeeklyResetSchedule, useValue: new WeeklyResetSchedule(DayOfWeek.Wednesday) },
    { provide: MonthlyResetSchedule, useValue: new MonthlyResetSchedule(1) },
    { provide: RollingResetSchedule, useValue: new RollingResetSchedule(7) },
  ],
};
