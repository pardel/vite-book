import { format } from 'date-fns'
import { stations } from 'virtual:stations'
import departures from './timetables/LKQ.csv'

const app = document.querySelector('#app')!
app.innerHTML = `<h1>Timetables</h1><p>Printed ${format(new Date(), 'd MMMM yyyy')}</p>`
const picker = document.createElement('select')
picker.setAttribute('aria-label', 'Station')
for (const code of stations) picker.append(new Option(code, code))
app.append(picker)
for (const row of departures) {
  const line = document.createElement('p')
  line.textContent = `${row.time}  ${row.destination}`
  app.append(line)
}
