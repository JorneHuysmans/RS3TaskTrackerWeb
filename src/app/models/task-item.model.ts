export interface TaskItem {
  id: string;
  title: string;
  notes: string;
  isCompleted: boolean;
  lastCompletedAt: string | null;
}
