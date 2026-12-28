import { TestBed } from '@angular/core/testing';
import { describe, it, expect } from 'vitest';

import { ProgressBarComponent } from './progress-bar.component';

describe('progressbar percentage calculation', () => {
  it.each([
    [3, 6, 50],
    [0, 10, 0],
    [10, 10, 100],
    [199, 200, 99],
    [0, 0, 0],
  ])('%s of %s is %s%%', (completed, total, expected) => {
    // Arrange
    const fixture = TestBed.createComponent(ProgressBarComponent);

    // Act
    // componentRef = how Angular manages the component from the outside. Only the outside can fill in an input.
    fixture.componentRef.setInput('completed', completed);
    fixture.componentRef.setInput('total', total);

    // Assert
    // componentInstance = the ProgressBarComponent object itself, so we can read its values.
    expect(fixture.componentInstance.percentage()).toBe(expected);
  });
});
