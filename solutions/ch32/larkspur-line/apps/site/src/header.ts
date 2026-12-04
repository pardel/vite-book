import { PLANNER_LABEL } from './labels'

export function showHeader(header: Element): void {
  header.innerHTML = `<h1>The Larkspur Line</h1><button id="plan">${PLANNER_LABEL}</button>`
}
