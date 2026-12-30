import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';

import { SidebarComponent } from './core/layout/sidebar/sidebar.component';
import { PageHeaderComponent } from './core/layout/page-header/page-header.component';
import { PageData } from './models/page-data.model';

@Component({
  imports: [RouterOutlet, SidebarComponent, PageHeaderComponent],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
  // Listens to the whole page, so Escape works wherever the focus is.
  host: { '(document:keydown.escape)': 'closeSidebar()' },
})
export class App {
  // The router is a service of Angular. It knows which url is open and which route belongs to it.
  private readonly _router = inject(Router);

  // Only matters on a narrow screen. On a wide screen the css always shows the sidebar.
  protected readonly isSidebarOpen = signal(false);

  // The heading and subtitle for the page header. They are in 'data' of the current route (see app.routes.ts).
  protected readonly pageData = computed(() => {
    // A computed only runs again when a signal inside it changes, and the current route is not a signal.
    // lastSuccessfulNavigation is one, and it changes every time another page is opened.
    // So we don't need its value: reading it is enough to run this code again for every new page.
    this._router.lastSuccessfulNavigation();

    // Angular keeps the open routes as a tree. 'snapshot' is how that tree looks right now.
    // 'root' is the top of the tree: always there, but it is not a page and not in our routes.
    const root = this._router.routerState.snapshot.root;

    // The route below it is the one from app.routes.ts that matches the url, e.g. 'dailies'.
    // There is none yet while the app is starting, that is why it can be null.
    const currentRoute = root.firstChild;

    // Angular doesn't know what is inside 'data', so we tell TypeScript with 'as'.
    return currentRoute?.data as PageData | undefined;
  });

  protected openSidebar(): void {
    this.isSidebarOpen.set(true);
  }

  protected closeSidebar(): void {
    this.isSidebarOpen.set(false);
  }
}
