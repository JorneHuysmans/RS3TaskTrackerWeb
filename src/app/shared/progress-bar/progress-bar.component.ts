import { Component, computed, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-progress-bar',
  styleUrl: './progress-bar.component.css',
  templateUrl: './progress-bar.component.html',
})
export class ProgressBarComponent {
  readonly completed = input.required<number>();
  readonly total = input.required<number>();
  readonly percentage = computed(() => (this.total() === 0 ? 0 : Math.floor((this.completed() / this.total()) * 100)));
}
