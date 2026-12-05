import { MILEPOSTS, singleFare } from './fares'

const NAMES: Record<string, string> = {
  LKQ: 'Larkspur Quay',
  SMH: 'Saltmarsh Halt',
  GWC: 'Gullwing Cove',
  FHV: 'Fernhaven',
  ULK: 'Upper Larkspur',
  BBJ: 'Brackenbridge Junction',
}

/**
 * The fare finder on the tickets page.
 *
 * - Two lists labelled "From" and "To", a checkbox labelled "Child ticket",
 *   and a button "Find fare".
 * - Pressing the button shows the single fare in the status area, as "£4.44".
 * - The same station twice shows "Choose two different stations" instead.
 * - Each answer replaces the one before.
 */
export function mountFareFinder(container: HTMLElement): void {
  const options = Object.keys(MILEPOSTS)
    .map((code) => `<option value="${code}">${NAMES[code]}</option>`)
    .join('')
  container.innerHTML = `
    <form>
      <label>From <select name="from">${options}</select></label>
      <label>To <select name="to">${options}</select></label>
      <label><input type="checkbox" name="child" /> Child ticket</label>
      <button type="submit">Find fare</button>
      <output role="status"></output>
    </form>
  `
  const form = container.querySelector('form')!
  const status = container.querySelector('output')!
  form.addEventListener('submit', (event) => {
    event.preventDefault()
    const data = new FormData(form)
    const from = String(data.get('from'))
    const to = String(data.get('to'))
    if (from === to) {
      status.textContent = 'Choose two different stations'
      return
    }
    const pence = singleFare(from, to, { child: data.get('child') === 'on' })
    status.textContent = `£${(pence / 100).toFixed(2)}`
  })
}
