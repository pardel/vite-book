/** Whole days from today until opening day, as set in vite.config.ts. */
export function daysToGo(today: Date): number {
  const opening = new Date(__OPENING_DAY__)
  return Math.ceil((opening.getTime() - today.getTime()) / 86_400_000)
}

export function showCountdown(el: Element, today: Date): void {
  const days = daysToGo(today)
  el.textContent = days > 0 ? `${days} days to opening day` : 'The line is open!'
}
