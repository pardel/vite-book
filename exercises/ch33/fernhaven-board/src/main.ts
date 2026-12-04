import { nextDepartures } from './board'
import { fetchDepartures } from './feed'
import { renderBoard } from './render'

const table = document.querySelector<HTMLTableElement>('#board')!
const updated = document.querySelector<HTMLElement>('#updated')!

async function refresh(): Promise<void> {
  try {
    renderBoard(table, updated, nextDepartures(await fetchDepartures()), new Date())
  } catch {
    updated.textContent = 'Live departures are not available. Please check the posters.'
  }
}

refresh()
setInterval(refresh, 30_000)
