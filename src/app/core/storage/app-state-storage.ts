import { AppState } from '../../models/app-state.model';

export abstract class AppStateStorage {
  abstract load(): Promise<AppState>; // Promise<T> is similar to Task<T> in C#
  abstract save(appState: AppState): Promise<void>; // Promise<T> is similar to Task<T> in C#
}
