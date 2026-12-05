import { PLANNER_LABEL } from './planner'

export function showHeader(header: Element): void {
  header.innerHTML = `<h1>The Northern Heights Line</h1><button id="plan">${PLANNER_LABEL}</button>`
}
