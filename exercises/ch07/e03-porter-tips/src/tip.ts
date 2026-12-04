// A travel tip on the front page, different on each visit.
import { PLANNER_TIPS } from './planner'

export function showTip(el: Element): void {
  const tip = PLANNER_TIPS[Math.floor(Math.random() * PLANNER_TIPS.length)]
  el.textContent = `Tip: ${tip}`
}
