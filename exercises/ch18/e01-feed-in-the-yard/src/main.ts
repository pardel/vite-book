interface Departure {
  time: string
  destination: string
  status: string
}

// In production, the station server answers /api. In the dev server,
// a plugin answers with the files in fixtures/departures.
const response = await fetch('/api/departures/FPK')
const departures: Departure[] = await response.json()

const app = document.querySelector('#app')!
app.innerHTML = '<h1>Departures from Finsbury Park</h1>'
for (const d of departures) {
  const line = document.createElement('p')
  line.textContent = `${d.time}  ${d.destination}  ${d.status}`
  app.append(line)
}
