export interface TaskItem {
  id: string;
  title: string;
  notes: string;
  isCompleted: boolean;
  lastCompletedAt: string | null;
}

// Pick only takes the two values in the second parameter from the first parameter and puts it into TaskFormValue.
export type TaskFormValue = Pick<TaskItem, 'title' | 'notes'>;