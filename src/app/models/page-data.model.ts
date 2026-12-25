import { TaskCategory } from './task-category.model';

// The data every route gives to the page header.
export interface PageData {
  heading: string;
  subtitle?: string;
}

// The data of a route that shows the tasks page.
export interface TasksPageData extends PageData {
  categories: TaskCategory[];
}
