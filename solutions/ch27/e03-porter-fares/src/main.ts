import type { Fare } from './fares.server'

// The fares come from the station server, which reads the same fare table
// the ticket office uses, so the page and the office cannot disagree.
// Only the type is imported from fares.server.ts: `import type` is removed
// from the JavaScript, so none of the module reaches the browser.
const table = document.querySelector<HTMLTableElement>('#fares')!
const response = await fetch('/api/fares')
const fares: Record<string, Fare> = await response.json()
for (const [journey, fare] of Object.entries(fares)) {
  table.insertAdjacentHTML('beforeend', `<tr><td>${journey}</td><td>£${fare.single.toFixed(2)}</td><td>£${fare.return.toFixed(2)}</td></tr>`)
}
