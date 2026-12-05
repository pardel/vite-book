import './departure-board'
import { formatTime } from './time'

document.querySelector('#updated')!.textContent = `Updated ${formatTime(new Date())}`
