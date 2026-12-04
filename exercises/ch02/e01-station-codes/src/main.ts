// The clock on platform 1. This file imports the station codes with an
// alias, '@stations/...', instead of a relative path. Vite does not know
// the alias yet: see vite.config.ts.
import { format } from 'date-fns'
import { stationName } from '@stations/codes'

document.querySelector('#station')!.textContent = stationName('LKQ')

const clock = document.querySelector('#clock')!
const tick = () => (clock.textContent = format(new Date(), 'HH:mm:ss'))
tick()
setInterval(tick, 1000)
