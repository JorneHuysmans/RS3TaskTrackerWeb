import { IconShape } from '../shared/icon/icon.component';
import { TaskCategory } from './task-category.model';

export interface SidebarLink {
  path: string;
  label: string;
  icon: IconShape;
  /** The number inside the icon: the length of the period in days. */
  iconNumber?: number;
  categories: TaskCategory[];
}
