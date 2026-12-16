import { AppState } from '../../models/app-state.model';

export abstract class AppStateStorage {
  abstract load(): Promise<AppState>; // promise<T> lijkt op Task<T> in C#
  abstract save(appState: AppState): Promise<void>; // promise<T> lijkt op Task<T> in C#
}
