import { showCountdown } from './countdown'
import { showFares } from './fare-panel'
import { showHeader } from './header'
import { showPoster } from './poster'

showHeader(document.querySelector('header')!)
showPoster(document.querySelector<HTMLImageElement>('#poster')!)
showCountdown(document.querySelector('#countdown')!, new Date())
showFares(document.querySelector('#fares')!)

document.querySelector('#plan')!.addEventListener('click', async () => {
  // The planner carries the whole opening-week timetable, and most visitors
  // never open it, so it is loaded when it is asked for.
  const { openPlanner } = await import('./planner')
  openPlanner(document.querySelector('#app')!)
})
