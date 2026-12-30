import { inject, Injectable, signal } from '@angular/core';
import { AppStateStorage } from '../storage/app-state-storage';
import { AppState, createDefaultAppState } from '../../models/app-state.model';
import { TaskItem } from '../../models/task-item.model';
import { TaskCategory } from '../../models/task-category.model';
import { ResetService } from '../reset/reset.service';

@Injectable({ providedIn: 'root' })
export class AppStateService {
  private readonly _appStateStorage = inject(AppStateStorage);
  private readonly _resetService = inject(ResetService);
  private readonly _appState = signal<AppState>(createDefaultAppState());
  private readonly _isLoaded = signal(false);
  private readonly _now = signal(new Date());

  readonly appState = this._appState.asReadonly();
  readonly isLoaded = this._isLoaded.asReadonly();
  readonly now = this._now.asReadonly();

  constructor() {
    this.loadState();
  }

  private async loadState() {
    this._appState.set(await this._appStateStorage.load());
    this.applyResets();
    this._isLoaded.set(true);

    setInterval(() => {
      this.applyResets();
      this._now.set(new Date());
    }, 1000);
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
    this.updateAllLists((tasks) => tasks.filter((task) => task.id !== id));
  }

  editTask(id: string, updatedTitle: string, updatedNotes: string): void {
    this.updateAllLists((tasks) =>
      tasks.map((task) => (task.id === id ? { ...task, title: updatedTitle, notes: updatedNotes } : task)),
    );
  }

  toggleTask(id: string): void {
    this.updateAllLists((tasks) => {
      const toggledTask = tasks.find((task) => task.id === id);
      // This runs for all four lists, but the task is only in one of them.
      if (!toggledTask) {
        return tasks;
      }

      // Reopened: move the task to the end, so it becomes the last of the open tasks.
      // Otherwise it would jump back to the place where it was before it was completed.
      if (toggledTask.isCompleted) {
        const otherTasks = tasks.filter((task) => task.id !== id);
        return [...otherTasks, { ...toggledTask, isCompleted: false }];
      }

      // Completed: keep its place in the list. task-panel shows completed tasks at the bottom.
      return tasks.map((task) =>
        task.id === id ? { ...task, isCompleted: true, lastCompletedAt: new Date().toISOString() } : task,
      );
    });
  }

  countTasks(categories: TaskCategory[]): { completed: number; total: number } {
    let completed: number = 0;
    let total: number = 0;

    categories.forEach((category) => {
      const tasks = this.appState()[category];
      completed += tasks.filter((task) => task.isCompleted).length;
      total += tasks.length;
    });

    return { completed, total };
  }

  private updateAllLists(updateList: (tasks: TaskItem[]) => TaskItem[]): void {
    this.updateState((appState) => ({
      ...appState,
      dailies: updateList(appState.dailies),
      weeklies: updateList(appState.weeklies),
      monthlies: updateList(appState.monthlies),
      rollings: updateList(appState.rollings),
    }));
  }

  private updateState(updater: (state: AppState) => AppState): void {
    if (!this._isLoaded()) {
      console.warn('State update ignored: app state is not loaded yet.');
      return;
    }
    this._appState.update((currAppState) => updater(currAppState));
    this._appStateStorage.save(this._appState());
  }

  private applyResets(): void {
    const result = this._resetService.applyResets(this._appState(), new Date());
    this._appState.set(result.state);

    // applyResets will run every second, so only save when a task was actually reset.
    if (result.anyReset) {
      this._appStateStorage.save(result.state);
    }
  }
}
