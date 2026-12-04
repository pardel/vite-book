import { openPlanner } from './planner'

const button = document.querySelector('#plan')!
const section = document.querySelector('#planner')!

button.addEventListener('click', () => {
  openPlanner(section)
})
