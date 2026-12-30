import { Component, input, output } from '@angular/core';

import { IconComponent } from '../../../shared/icon/icon.component';

@Component({
  imports: [IconComponent],
  selector: 'app-page-header',
  styleUrl: './page-header.component.css',
  templateUrl: './page-header.component.html',
})
export class PageHeaderComponent {
  readonly heading = input.required<string>();
  readonly subtitle = input<string>();
  // Only reports the click, app opens the sidebar.
  readonly menuClick = output<void>();
}
