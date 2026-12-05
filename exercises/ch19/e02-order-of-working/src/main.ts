import summer from './timetables/summer.json'

const app = document.querySelector('#app')!
app.innerHTML = `<h1>Summer timetable, edition ${summer.edition}</h1>`
for (const d of summer.departures) {
  const line = document.createElement('p')
  line.textContent = `${d.time} to ${d.to}`
  app.append(line)
}
