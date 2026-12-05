import { showTip } from './tip'

const button = document.querySelector('#plan')!
const section = document.querySelector('#planner')!

button.addEventListener('click', async () => {
  // Load the planner, its stylesheet and date-fns only when asked for.
  const { openPlanner } = await import('./planner')
  openPlanner(section)
})

showTip(document.querySelector('#tip')!)
