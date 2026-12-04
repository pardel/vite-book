import './board.css'
import { fetchDepartures } from './feed'

/**
 * The departure board on a station PC.
 *
 * - While the feed is answering, it shows "Loading departures…".
 * - When the feed answers, one row per departure appears, and the
 *   loading message goes away.
 */
export async function mountBoard(container: HTMLElement): Promise<void> {
  const loading = document.createElement('p')
  loading.className = 'loading'
  loading.textContent = 'Loading departures…'
  const table = document.createElement('table')
  table.className = 'board'
  table.createCaption().textContent = 'Departures'
  container.replaceChildren(loading, table)

  const body = table.createTBody()
  for (const departure of await fetchDepartures()) {
    const row = body.insertRow()
    for (const text of [departure.time, departure.destination, departure.status]) {
      row.insertCell().textContent = text
    }
  }
  loading.hidden = true
}
