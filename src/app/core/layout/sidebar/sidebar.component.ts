import { Component, inject, output } from '@angular/core';

import { version } from '../../../../../package.json';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { SidebarLink } from '../../../models/sidebar-link.model';
import { AppStateService } from '../../state/app-state.service';
import { TaskCategory } from '../../../models/task-category.model';
import { IconComponent } from '../../../shared/icon/icon.component';

export const sidebarLinks: SidebarLink[] = [
  { path: '/overview', label: 'Overview', icon: 'star', categories: ['dailies', 'weeklies', 'monthlies', 'rollings'] },
  { path: '/dailies', label: 'Dailies', icon: 'calendar', iconNumber: 1, categories: ['dailies'] },
  { path: '/weeklies', label: 'Weeklies', icon: 'calendar', iconNumber: 7, categories: ['weeklies'] },
  { path: '/monthlies', label: 'Monthlies', icon: 'calendar', iconNumber: 30, categories: ['monthlies'] },
  { path: '/rollings', label: 'Rollings', icon: 'round-arrow', iconNumber: 7, categories: ['rollings'] },
];

@Component({
  imports: [RouterLink, RouterLinkActive, IconComponent],
  selector: 'app-sidebar',
  styleUrl: './sidebar.component.css',
  templateUrl: './sidebar.component.html',
})
export class SidebarComponent {
  private readonly _appstateService = inject(AppStateService);
  protected readonly version = version;
  protected readonly links = sidebarLinks;
  // Only reports the click, app closes the sidebar on a narrow screen.
  readonly linkClick = output<void>();

  protected countTasks(categories: TaskCategory[]): { completed: number; total: number } {
    return this._appstateService.countTasks(categories);
  }
}
