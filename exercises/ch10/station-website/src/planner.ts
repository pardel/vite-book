// The journey planner. Most visitors never open it, and the date library
// it uses is most of the site's JavaScript.
import { addMinutes, format } from 'date-fns'
import './planner.css'

/** Minutes from Larkspur Quay to each station. */
const runningTimes: Record<string, number> = {
  'Saltmarsh Halt': 16,
  'Gullwing Cove': 31,
  Fernhaven: 47,
  'Upper Larkspur': 62,
  'Brackenbridge Junction': 75,
}

/** Minutes from Larkspur Quay to `station`. */
export function journeyTime(station: string): number {
  return runningTimes[station] ?? 0
}

export function openPlanner(el: Element): void {
  const departs = new Date(2027, 3, 3, 10, 15)
  el.innerHTML =
    '<h1>Journey planner</h1><p>The 10:15 from Larkspur Quay.</p><table class="planner">' +
    Object.keys(runningTimes)
      .map((station) => `<tr><td>${station}</td><td>${format(addMinutes(departs, journeyTime(station)), 'HH:mm')}</td></tr>`)
      .join('') +
    '</table>'
}
