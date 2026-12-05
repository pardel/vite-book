import { platformFor } from './platforms'

const departures = [
  { time: '10:15', destination: 'Alexandra Palace' },
  { time: '10:40', destination: 'Stroud Green' },
]

document.querySelector('#board')!.innerHTML = departures
  .map((d) => `<p>${d.time} ${d.destination}, platform ${platformFor(d.destination)}</p>`)
  .join('')
