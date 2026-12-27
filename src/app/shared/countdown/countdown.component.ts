import { Component, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-countdown',
  styleUrl: './countdown.component.css',
  templateUrl: './countdown.component.html',
})
export class CountdownComponent {
  readonly countdown = input.required<string>();
}
