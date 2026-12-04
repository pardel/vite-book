import './board.css'

export interface Departure {
  time: string
  destination: string
  platform: number
  status: string
}

const COLUMNS = [
  { heading: 'Time', key: 'time' },
  { heading: 'Destination', key: 'destination' },
  { heading: 'Platform', key: 'platform' },
  { heading: 'Status', key: 'status' },
] as const

/**
 * Draws the departure board for `station` into `container`.
 *
 * - Four columns: Time, Destination, Platform and Status.
 * - On a screen wider than 600 pixels, all four are shown.
 * - On a phone (600 pixels or narrower) the Platform column is hidden,
 *   and the other three stay visible.
 * - The board is never printed (see board.css).
 */
export function drawBoard(container: HTMLElement, station: string, departures: Departure[]): void {
  const table = document.createElement('table')
  table.className = 'board'
  table.createCaption().textContent = `Departures from ${station}`
  const head = table.createTHead().insertRow()
  for (const column of COLUMNS) {
    const th = document.createElement('th')
    th.scope = 'col'
    th.className = column.key
    th.textContent = column.heading
    head.append(th)
  }
  const body = table.createTBody()
  for (const departure of departures) {
    const row = body.insertRow()
    for (const column of COLUMNS) {
      const cell = row.insertCell()
      cell.className = column.key
      cell.textContent = String(departure[column.key])
    }
  }
  container.replaceChildren(table)
}
