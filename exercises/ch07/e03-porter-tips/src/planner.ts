// The journey planner. Most visitors never open it, and the date library
// it uses is most of the site's JavaScript.
import { addMinutes, format } from 'date-fns'
import './planner.css'

export const PLANNER_TIPS = [
  'Return tickets are valid for a month.',
  'Bicycles travel free on the first and last train of the day.',
  'Request stops are marked with an x: tell the guard where you want to alight.',
]

const runningTimes: Record<string, number> = {
  'Saltmarsh Halt': 16,
  'Gullwing Cove': 31,
  Fernhaven: 47,
  'Upper Larkspur': 62,
  'Brackenbridge Junction': 75,
}

export function openPlanner(el: Element): void {
  const departs = new Date(2027, 3, 3, 10, 15)
  el.innerHTML =
    '<h2>Journey planner</h2><table class="planner">' +
    Object.entries(runningTimes)
      .map(([station, minutes]) => `<tr><td>${station}</td><td>${format(addMinutes(departs, minutes), 'HH:mm')}</td></tr>`)
      .join('') +
    '</table>'
}
