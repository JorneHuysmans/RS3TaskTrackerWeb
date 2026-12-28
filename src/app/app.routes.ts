import { Routes } from '@angular/router';
import { TasksPageComponent } from './features/tasks/tasks-page/tasks-page.component';
import { TasksPageData } from './models/page-data.model';

// Links a url to a page. The router checks the routes from top to bottom and uses the first one that matches.
export const routes: Routes = [
  {
    // The part of the url after the domain: http://localhost:4200/dailies
    path: 'dailies',
    // The page that is shown in <router-outlet>.
    component: TasksPageComponent,
    // Our own extra information about this page:
    // - heading and subtitle are read in app.ts, for the page header.
    // - categories goes to the input with the same name in tasks-page.
    // 'satisfies' lets TypeScript check the data, e.g. for a typo in a category.
    data: {
      heading: 'Dailies',
      subtitle: 'Track daily activities - auto-reset included',
      categories: ['dailies'],
    } satisfies TasksPageData,
  },
  {
    path: 'monthlies',
    component: TasksPageComponent,
    data: {
      heading: 'Monthlies',
      subtitle: 'Track monthly activities - auto-reset included',
      categories: ['monthlies'],
    } satisfies TasksPageData,
  },
  {
    path: 'weeklies',
    component: TasksPageComponent,
    data: {
      heading: 'Weeklies',
      subtitle: 'Track weekly activities - auto-reset included',
      categories: ['weeklies'],
    } satisfies TasksPageData,
  },
  {
    path: 'rollings',
    component: TasksPageComponent,
    data: {
      heading: 'Rollings',
      subtitle: 'Track rolling activities - auto-reset included',
      categories: ['rollings'],
    } satisfies TasksPageData,
  },
  {
    path: 'overview',
    component: TasksPageComponent,
    data: {
      heading: 'Overview',
      subtitle: 'Track daily, weekly, monthly and rolling activities - auto-reset included',
      categories: ['dailies', 'weeklies', 'monthlies', 'rollings'],
    } satisfies TasksPageData,
  },
  // '**' matches every other url: the empty one and urls that don't exist. Must be the last route.
  // Goes to the overview with all lists.
  { path: '**', redirectTo: 'overview' },
];
