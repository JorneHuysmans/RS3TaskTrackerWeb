import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { SidebarComponent } from './core/layout/sidebar/sidebar.component';
import { PageHeaderComponent } from './core/layout/page-header/page-header.component';

@Component({
  imports: [RouterOutlet, SidebarComponent, PageHeaderComponent],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('rs3-task-tracker-web');
}
