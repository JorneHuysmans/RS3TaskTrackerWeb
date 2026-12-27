export function formatCountdown(milliseconds: number): string {
  if (milliseconds <= 0) {
    return '00:00:00';
  }

  // Math.floor drops the decimals, because dividing two numbers can give a decimal in JavaScript.
  const totalSeconds = Math.floor(milliseconds / 1000);
  // 86_400 is a numeric literal with a visual digital separator. 86.400 -> 86_400. Just for easier reading.
  const days = Math.floor(totalSeconds / 86_400);
  // % gives what is left after the whole days, hours or minutes are taken out.
  const hours = Math.floor(totalSeconds / 3600) % 24;
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const seconds = totalSeconds % 60;

  if (days === 0) {
    // padStart adds a 0 in front until there are 2 characters: 1 becomes 01.
    // Concatenate hours, minutes and seconds together with a ':'
    return [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':');
  }
  // If countdown is 24 hours or longer. We return the format => '1d 14h' or '1d'
  return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
}
