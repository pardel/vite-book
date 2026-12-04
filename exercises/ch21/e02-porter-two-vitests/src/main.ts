import { fare } from './fares'

document.querySelector('#app')!.textContent =
  `Larkspur Quay to Bramble Junction: £${(fare(3, 'single') / 100).toFixed(2)}`
