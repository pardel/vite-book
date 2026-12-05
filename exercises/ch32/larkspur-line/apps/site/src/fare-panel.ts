import { priceFor } from '@larkspur/fares'

const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`

/** Fares from Larkspur Quay to Gullwing Cove, for the home page. */
export function showFares(list: Element): void {
  const adult = priceFor('LKQ', 'GWC')
  const child = priceFor('LKQ', 'GWC', { age: 10 })
  // @ts-expect-error The fares package's types are out of date: the railcard is called 'senior-railcard'.
  const senior = priceFor('LKQ', 'GWC', { age: 67, railcard: 'senior-railcard' })
  list.innerHTML = `<li>Adult ${pounds(adult)}</li><li>Child ${pounds(child)}</li><li>Senior railcard ${pounds(senior)}</li>`
}
