// The front page: the route map, the end-to-end journey time, and the
// printable timetable.
import { journeyTime } from './planner'

export function showHome(el: Element): void {
  el.innerHTML = `
    <h1>The Northern Heights Line</h1>
    <p>Reopening Saturday 3 April 2027.</p>
    <img src="/src/assets/route-map.svg" alt="The line from Finsbury Park to Alexandra Palace" width="640" />
    <p>Finsbury Park to Alexandra Palace: ${journeyTime('Alexandra Palace')} minutes.</p>
    <p><a href="${import.meta.env.BASE_URL}timetable.pdf">Printable timetable (PDF)</a></p>
  `
}
