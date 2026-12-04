// The front page: the route map, the end-to-end journey time, and the
// printable timetable.
import { journeyTime } from './running-times'
import routeMap from './assets/route-map.svg'

export function showHome(el: Element): void {
  el.innerHTML = `
    <h1>The Larkspur Line</h1>
    <p>Reopening Saturday 3 April 2027.</p>
    <img src="${routeMap}" alt="The line from Larkspur Quay to Brackenbridge Junction" width="640" />
    <p>Larkspur Quay to Brackenbridge Junction: ${journeyTime('Brackenbridge Junction')} minutes.</p>
    <p><a href="${import.meta.env.BASE_URL}timetable.pdf">Printable timetable (PDF)</a></p>
  `
}
