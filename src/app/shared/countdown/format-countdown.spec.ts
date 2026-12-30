import { describe, expect, it } from 'vitest';

import { formatCountdown } from './format-countdown';

// The function receives milliseconds. These make the durations in the tests readable.
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

describe('formatCountdown', () => {
  // it.each runs the same test once for every row.
  // %s in the name is replaced by the values of the row, in the same order.
  it.each([
    ['a negative duration', -5 * SECOND, '00:00:00'],
    ['zero', 0, '00:00:00'],
    ['less than a second', 999, '00:00:00'],
    ['single digits', HOUR + 2 * MINUTE + 3 * SECOND, '01:02:03'],
    ['double digits', 12 * HOUR + 34 * MINUTE + 56 * SECOND, '12:34:56'],
    ['one millisecond less than a day', DAY - 1, '23:59:59'],
    ['exactly one day', DAY, '1d 0h 0m'],
    ['a day and some hours', DAY + 3 * HOUR, '1d 3h 0m'],
    ['days with minutes but no whole hour', 6 * DAY + 59 * MINUTE, '6d 0h 59m'],
    ['the longest month', 30 * DAY + 23 * HOUR + 59 * MINUTE, '30d 23h 59m'],
    // each %s stands for a value in the it.each-array elements.
    // e.g. 'formats a negative duration (-5000 ms) as 00:00:00'
  ])('formats %s (%s ms) as %s', (_description, milliseconds, expected) => {
    expect(formatCountdown(milliseconds)).toBe(expected);
  });
});
