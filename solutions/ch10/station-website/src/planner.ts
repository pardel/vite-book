// The journey planner. Most visitors never open it, and the date library
// it uses is most of the site's JavaScript.
import { addMinutes, format } from 'date-fns'
import { journeyTime, runningTimes } from './running-times'
import './planner.css'

export function openPlanner(el: Element): void {
  const departs = new Date(2027, 3, 3, 10, 15)
  el.innerHTML =
    '<h1>Journey planner</h1><p>The 10:15 from Larkspur Quay.</p><table class="planner">' +
    Object.keys(runningTimes)
      .map((station) => `<tr><td>${station}</td><td>${format(addMinutes(departs, journeyTime(station)), 'HH:mm')}</td></tr>`)
      .join('') +
    '</table>'
}
