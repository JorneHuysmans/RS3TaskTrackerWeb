import { Component, input } from '@angular/core';
import { TaskCategory } from '../../../models/task-category.model';
import { TaskPanelComponent } from '../task-panel/task-panel.component';

@Component({
  imports: [TaskPanelComponent],
  selector: 'app-tasks-page',
  styleUrl: './tasks-page.component.css',
  templateUrl: './tasks-page.component.html',
})
export class TasksPageComponent {
  // The categories to show, one panel for each. No parent passes this with [categories]="...":
  // the router does it, with 'categories' from the data of the route (see app.routes.ts).
  // The magic here is that because readonly "categories" has the same name as a property in data in app.routes.ts
  // the categories value from data in app.routes.ts is available here.
  readonly categories = input.required<TaskCategory[]>();
}
