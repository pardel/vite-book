import { format } from 'date-fns'
import { statusOf, type Departure } from './board'

/** Fill the board's table, and say when it was last updated. */
export function renderBoard(table: HTMLTableElement, updated: HTMLElement, departures: Departure[], now: Date): void {
  table.replaceChildren()
  const head = table.createTHead().insertRow()
  for (const title of ['Time', 'To', 'Platform', 'Status']) {
    const th = document.createElement('th')
    th.textContent = title
    head.append(th)
  }
  const body = table.createTBody()
  for (const d of departures) {
    const row = body.insertRow()
    for (const text of [d.time, d.to, String(d.platform), statusOf(d)]) row.insertCell().textContent = text
  }
  updated.textContent = `Updated at ${format(now, 'HH:mm')}`
}
