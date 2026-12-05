import { fastest } from './route'
import { STATIONS } from './stations'

export function openPlanner(app: HTMLElement): void {
  const options = STATIONS.map((s) => `<option value="${s.code}">${s.name}</option>`).join('')
  app.innerHTML = `<form><select name="from">${options}</select><select name="to">${options}</select></form><p id="result"></p>`
  app.querySelector('form')!.addEventListener('change', (event) => {
    const form = (event.currentTarget as HTMLFormElement).elements as unknown as Record<string, HTMLSelectElement>
    app.querySelector('#result')!.textContent = fastest(form.from.value, form.to.value)
  })
}
