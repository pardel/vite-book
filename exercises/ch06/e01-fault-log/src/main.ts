import { platformFor } from './platforms'

const departures = [
  { time: '10:15', destination: 'Brackenbridge Junction' },
  { time: '10:40', destination: 'Saltmarsh Halt' },
]

document.querySelector('#board')!.innerHTML = departures
  .map((d) => `<p>${d.time} ${d.destination}, platform ${platformFor(d.destination)}</p>`)
  .join('')
