import departures from './timetables/LKQ.csv'

const app = document.querySelector('#app')!
app.innerHTML = `<h1>Departures from Larkspur Quay</h1>`
const list = document.createElement('ul')
for (const row of departures) {
  const item = document.createElement('li')
  item.textContent = `${row.time}  ${row.destination}  (platform ${row.platform})`
  list.append(item)
}
app.append(list)
