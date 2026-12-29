import { Component } from '@angular/core';

import { version } from '../../../../../package.json';

@Component({
  imports: [],
  selector: 'app-sidebar',
  styleUrl: './sidebar.component.css',
  templateUrl: './sidebar.component.html',
})
export class SidebarComponent {
  protected readonly version = version;
}
