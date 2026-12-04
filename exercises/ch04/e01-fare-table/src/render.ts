import type { Fare } from './fares'

const pounds = (n: number) => `£${n.toFixed(2)}`

export function renderFares(table: Element, fares: Fare[]): void {
  table.innerHTML =
    '<tr><th>To</th><th>Adult</th><th>Child</th></tr>' +
    fares.map((f) => `<tr><td>${f.to}</td><td>${pounds(f.adult)}</td><td>${pounds(f.child)}</td></tr>`).join('')
}
