import { fareTable } from './fares.server'

// The fares come straight from the server's own module, so the page and
// the ticket office can never disagree.
const table = document.querySelector<HTMLTableElement>('#fares')!
for (const [journey, fare] of Object.entries(fareTable())) {
  table.insertAdjacentHTML('beforeend', `<tr><td>${journey}</td><td>£${fare.single.toFixed(2)}</td><td>£${fare.return.toFixed(2)}</td></tr>`)
}
