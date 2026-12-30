import { Component, input } from '@angular/core';

export type IconShape = 'star' | 'calendar' | 'round-arrow' | 'pencil' | 'trash' | 'menu';

@Component({
  imports: [],
  selector: 'app-icon',
  styleUrl: './icon.component.css',
  templateUrl: './icon.component.html',
})
export class IconComponent {
  readonly shape = input.required<IconShape>();
  /** Optional number inside the calendar or the round arrow. */
  readonly number = input<number>();
}
