import week from './opening-week.json'

export const PLANNER_LABEL = 'Plan a journey'

/** The journey planner, with every train in the opening week. */
export function openPlanner(app: Element): void {
  const rows = week.trains.map(
    (t) => `<tr><td>${t.day}</td><td>${t.at}</td><td>${t.from}</td><td>${t.to}</td></tr>`,
  )
  app.innerHTML = `<h2>${week.edition}</h2><table>${rows.join('')}</table>`
}
