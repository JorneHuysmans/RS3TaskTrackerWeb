import { inject, Injectable, signal } from '@angular/core';
import { AppStateStorage } from '../storage/app-state-storage';
import { AppState, createDefaultAppState } from '../../models/app-state.model';
import { TaskItem } from '../../models/task-item.model';
import { TaskCategory } from '../../models/task-category.model';

@Injectable({ providedIn: 'root' })
export class AppStateService {
  private readonly appStateStorage = inject(AppStateStorage);
  private readonly _appState = signal<AppState>(createDefaultAppState());
  private readonly _isLoaded = signal(false);

  readonly appState = this._appState.asReadonly();
  readonly isLoaded = this._isLoaded.asReadonly();

  constructor() {
    this.loadState();
  }

  private async loadState() {
    this._appState.set(await this.appStateStorage.load());
    this._isLoaded.set(true);
  }
  addTask(taskTitle: string, taskNotes: string, category: TaskCategory): void {
    const task: TaskItem = {
      id: crypto.randomUUID(),
      title: taskTitle,
      notes: taskNotes,
      isCompleted: false,
      lastCompletedAt: null,
    };
    this.updateState((appState) => {
      // Bracket notation: state[category] reads the property whose name is stored in 'category'-variable
      // e.g. category = 'weeklies' -> state['weeklies'] is the same as state.weeklies
      // computed property name: { [category]: value } uses the value of 'category' as the key.
      // withouth the `[]` brackets, { category: value } would create a key literally named category.
      // Together with the spread: copy the whole state and replace only the list which is identified by 'category'-variable. 
      return { ...appState, [category]: [...appState[category], task] };
    });
  }
  deleteTask(id: string): void {
    this.updateAllLists(tasks => tasks.filter(task => task.id !== id));
  }
  editTask(id: string, updatedTitle: string, updatedNotes: string): void {
    this.updateAllLists(tasks => tasks.map(task => task.id === id ? { ...task, title: updatedTitle, notes: updatedNotes } : task));
  }
  toggleTask(id: string): void {
    this.updateAllLists(tasks => tasks.map(task => task.id === id ? { ...task, isCompleted: !task.isCompleted, lastCompletedAt: task.isCompleted ?  task.lastCompletedAt : new Date().toISOString()} : task));
  }
  private updateAllLists(updateList: (tasks: TaskItem[]) => TaskItem[]): void {
    this.updateState((appState) => ({
      ...appState,
      dailies: updateList(appState.dailies),
      weeklies: updateList(appState.weeklies),
      monthlies: updateList(appState.monthlies),
      rollings: updateList(appState.rollings)
    }));
  }
  private updateState(updater: (state: AppState) => AppState): void {
    if(!this._isLoaded()){
      console.warn('State update ignored: app state is not loaded yet.');
      return;
    }
    this._appState.update((currAppState) => updater(currAppState));
    this.appStateStorage.save(this._appState());
  }
}
