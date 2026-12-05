import departures from './timetables/larkspur-quay.csv'
import { departuresUrl } from './feed'

const app = document.querySelector('#app')!
app.innerHTML = `<h1>Departures from Larkspur Quay</h1><p>Live times: <a href="${departuresUrl()}">signalling feed</a></p>`
const list = document.createElement('ul')
for (const row of departures) {
  const item = document.createElement('li')
  item.textContent = `${row.time}  ${row.destination}  (platform ${row.platform})`
  list.append(item)
}
app.append(list)
