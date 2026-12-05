import settings from 'virtual:northern-heights-settings'
import { stations } from 'virtual:stations'
import departures from './timetables/FPK.csv'
import spreadsheet from './timetables/FPK.csv?url'

const NAMES: Record<string, string> = {
  FPK: 'Finsbury Park',
  APL: 'Alexandra Palace',
  SGR: 'Stroud Green',
}

const app = document.querySelector<HTMLElement>('#app')!
app.innerHTML = `
  <h1>Finsbury Park</h1>
  <p>Timetable edition ${settings.NORTHERN_HEIGHTS_EDITION}</p>
  <table>
    <tr><th>Time</th><th>To</th><th>Platform</th><th></th></tr>
    ${departures.map((row) => `<tr><td>${row.time}</td><td>${row.to}</td><td>${row.platform}</td><td>${row.note}</td></tr>`).join('')}
  </table>
  <p>
    <a href="${spreadsheet}" download="FPK.csv">Download this timetable as a spreadsheet</a> ·
    <a href="${import.meta.env.BASE_URL}assets/timetable.json">The whole line, for developers</a>
  </p>
  <h2>Running now</h2>
  <ul id="live"></ul>
  <footer>Enquiries: ${settings.NORTHERN_HEIGHTS_HELPLINE}</footer>
`

// Live running for every station with a timetable.
const live = app.querySelector('#live')!
for (const code of stations) {
  const item = document.createElement('li')
  live.append(item)
  fetch(`/api/departures/${code}`)
    .then((response) => (response.ok ? response.json() : null))
    .then((trains: { time: string; expected: string }[] | null) => {
      item.textContent = trains
        ? `${NAMES[code]}: ${trains.map((t) => `${t.time} expected ${t.expected}`).join(', ')}`
        : `${NAMES[code]}: no live information`
    })
    .catch((error) => {
      item.textContent = `${NAMES[code]}: ${error}`
    })
}
