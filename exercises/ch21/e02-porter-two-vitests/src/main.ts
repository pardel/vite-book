import { fare } from './fares'

document.querySelector('#app')!.textContent =
  `Finsbury Park to Cranley Gardens: £${(fare(3, 'single') / 100).toFixed(2)}`
