import { TaskItem } from './task-item.model';

export interface AppState {
  lastResetCheck: string;
  dailies: TaskItem[];
  weeklies: TaskItem[];
  monthlies: TaskItem[];
  rollings: TaskItem[];
}

export function createDefaultAppState(): AppState {
  return { 
    lastResetCheck: new Date().toISOString(),
    dailies: [],
    weeklies: [],
    monthlies: [],
    rollings: []
  }
}