import { Injectable } from '@angular/core';
import { AppState } from '../../models/app-state.model';
import { AppStateStorage } from './app-state-storage';

@Injectable()
export class LocalStorageAppStateStorage implements AppStateStorage {
  async load(): Promise<AppState> {
    throw new Error('Method not implemented.');
  }
  async save(appState: AppState): Promise<void> {
    throw new Error('Method not implemented.');
  }
}
