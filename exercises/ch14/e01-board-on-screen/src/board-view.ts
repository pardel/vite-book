export interface Departure {
  time: string
  destination: string
  status: string
}

/**
 * Draws the departure board for `station` into `container`.
 *
 * - A table whose caption is "Departures from <station>", with the column
 *   headings Time, Destination and Status.
 * - One row for each departure, in the order given.
 * - With no departures: no table, and the text "No more departures today".
 * - Text from the feed is shown as text, never treated as HTML.
 */
export function drawBoard(container: HTMLElement, station: string, departures: Departure[]): void {
  container.replaceChildren()
  if (departures.length === 0) {
    const empty = document.createElement('p')
    empty.textContent = 'No more departures today'
    container.append(empty)
    return
  }

  const table = document.createElement('table')
  const caption = table.createCaption()
  caption.textContent = `Departures from ${station}`

  const head = table.createTHead().insertRow()
  for (const heading of ['Time', 'Destination', 'Status']) {
    const th = document.createElement('th')
    th.scope = 'col'
    th.textContent = heading
    head.append(th)
  }

  const body = table.createTBody()
  for (const departure of departures) {
    const row = body.insertRow()
    for (const text of [departure.time, departure.destination, departure.status]) {
      row.insertCell().textContent = text
    }
  }
  container.append(table)
}
