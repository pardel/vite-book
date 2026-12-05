import { priceFor } from '@northern-heights/fares'

const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`

/** Fares from Finsbury Park to Crouch End, for the home page. */
export function showFares(list: Element): void {
  const adult = priceFor('FPK', 'CRE')
  const child = priceFor('FPK', 'CRE', { age: 10 })
  const senior = priceFor('FPK', 'CRE', { age: 67, railcard: 'senior' })
  list.innerHTML = `<li>Adult ${pounds(adult)}</li><li>Child ${pounds(child)}</li><li>Senior railcard ${pounds(senior)}</li>`
}
