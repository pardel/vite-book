import { DEPARTURES, NAMES } from './departures'

/** The station a page is for: / is Larkspur Quay, /BBJ is Brackenbridge Junction. */
export function stationFor(path: string): string {
  return path.replace(/^\//, '').split(/[/?#]/)[0].toUpperCase() || 'LKQ'
}

/** The departure board for a station, as HTML, or null if there is no such station. */
export function boardHtml(code: string): string | null {
  const departures = DEPARTURES[code]
  if (!departures) return null
  const rows = departures
    .map(
      (d) => `
      <tr>
        <td>${d.time}</td>
        <td>${d.to}<p class="calls" hidden>Calling at ${d.calls.join(', ') || 'no other stations'}</p></td>
        <td class="platform">${d.platform}</td>
        <td><button type="button" class="show-calls">Calling at</button></td>
      </tr>`,
    )
    .join('')
  return `
    <h1>Departures from ${NAMES[code]}</h1>
    <table>
      <thead><tr><th>Time</th><th>To</th><th class="platform">Platform</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table>`
}
