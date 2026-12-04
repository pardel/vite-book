// The departure board page. You do not need to change this file:
// it uses your functions from departure.ts.
import { formatDeparture, type Departure } from './departure'
import './style.css'

/** "HH:MM" for a time `minutes` from now. */
function clock(minutesFromNow = 0): string {
  const at = new Date(Date.now() + minutesFromNow * 60_000)
  return at.toTimeString().slice(0, 5)
}

// Today's trains, timed around whenever you open the page.
const departures: Departure[] = [
  { time: clock(-3), destination: 'Fernhaven', platform: 1 },
  { time: clock(1), destination: 'Saltmarsh Halt', platform: 2 },
  { time: clock(7), destination: 'Gullwing Cove', platform: 1 },
  { time: clock(16), destination: 'Upper Larkspur', platform: 3 },
  { time: clock(31), destination: 'Brackenbridge Junction', platform: 2 },
]

const board = document.querySelector('#departures')!

function render() {
  try {
    board.textContent = departures.map((d) => formatDeparture(d, clock())).join('\n')
  } catch (error) {
    board.textContent = String(error)
  }
}

render()
setInterval(render, 1000)
