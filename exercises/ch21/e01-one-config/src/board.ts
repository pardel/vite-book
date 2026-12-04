import { duration, type Leg } from './journey'

/** Draws a journey into the page's <main id="app">. */
export function showJourney(legs: Leg[]): void {
  const app = document.querySelector<HTMLElement>('#app')!
  const rows = legs.map((leg) => `<li>${leg.departs} ${leg.from} → ${leg.to} ${leg.arrives}</li>`)
  app.innerHTML = `<ol class="legs">${rows.join('')}</ol><p class="total">${duration(legs)} minutes</p>`
}
