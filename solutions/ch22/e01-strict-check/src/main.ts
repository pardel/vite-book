import { delayText } from './delays'
import { fromPlatform, type Departure } from './platforms'

const departures: Departure[] = [
  { time: '09:12', to: 'Bramble Junction', platform: '1' },
  { time: '09:20', to: 'Saltmarsh Halt', platform: '2' },
]

const rows = fromPlatform(departures, '1').map(
  (departure) => `<li>${departure.time} ${departure.to} · ${delayText(Number.NaN)}</li>`,
)
document.querySelector('#app')!.innerHTML = `<ul>${rows.join('')}</ul>`
