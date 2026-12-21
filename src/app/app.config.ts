import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { AppStateStorage } from './core/storage/app-state-storage';
import { LocalStorageAppStateStorage } from './core/storage/local-storage-app-state-storage';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    { provide: AppStateStorage, useClass: LocalStorageAppStateStorage },
  ],
};
