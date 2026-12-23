import { AppState, createDefaultAppState } from '../models/app-state.model';
import { TaskItem } from '../models/task-item.model';

// Only used by tests.
// Partial makes every field optional, so a test only passes the values that matter for that test.

export function createTask(overrides: Partial<TaskItem> = {}): TaskItem {
  return { id: '1', title: 'test', notes: '', isCompleted: false, lastCompletedAt: null, ...overrides };
}

export function createState(overrides: Partial<AppState> = {}): AppState {
  return { ...createDefaultAppState(), ...overrides };
}
