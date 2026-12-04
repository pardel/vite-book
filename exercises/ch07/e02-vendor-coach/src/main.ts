import { addMinutes, format } from 'date-fns'
import { timetable } from './timetable'

const now = new Date(2027, 3, 3, 10, 0)
document.querySelector('#clock')!.textContent = format(now, 'EEEE d MMMM, HH:mm')

document.querySelector('#board')!.innerHTML = timetable
  .map((t) => `<li>${format(addMinutes(now, t.inMinutes), 'HH:mm')} ${t.destination}</li>`)
  .join('')
