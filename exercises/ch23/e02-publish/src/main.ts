interface Train {
  time: string
  to: string
  platform: string
}

const timetable: Record<string, Train[]> = await (await fetch('/timetable.json')).json()
const app = document.querySelector('#app')!
app.innerHTML = Object.entries(timetable)
  .map(([station, trains]) => `<h2>${station}</h2><p>${trains.length} departures</p>`)
  .join('')
