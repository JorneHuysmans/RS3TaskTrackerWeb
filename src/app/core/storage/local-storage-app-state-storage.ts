import { Injectable } from '@angular/core';
import { AppState, createDefaultAppState } from '../../models/app-state.model';
import { AppStateStorage } from './app-state-storage';

const STORAGE_KEY = 'rs3-task-tracker.appstate';

@Injectable()
export class LocalStorageAppStateStorage implements AppStateStorage {
  async load(): Promise<AppState> {
    const json = localStorage.getItem(STORAGE_KEY);

    if (json === null) {
      return createDefaultAppState();
    }

    try {
      // Partial: data saved (localstorage json) by an older version may lack fields that were added to AppState later.
      // A default state is created first, then every field present in the saved data (localstorage json) overwrites its default.
      // Fields missing from the saved data keep their default value (a simple automatic migration).
      // Note: renaming a field or changing its type is NOT handled here and requires an explicit migration.
      const parsed = JSON.parse(json) as Partial<AppState>;
      return { ...createDefaultAppState(), ...parsed };
    } catch (error) {
      console.error('Saved app state is not valid, an empty app state is created.', error);
      // JSON.parse only throws on syntactically invalid JSON (e.g. manually edited in DevTools).
      // Without this catch the app would crash on every start: an empty state beats a broken app.
      return createDefaultAppState();
    }
  }
  async save(appState: AppState): Promise<void> {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  }
}
