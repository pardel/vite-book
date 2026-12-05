import { totalOwed } from './totals'

const owed = totalOwed([
  { ref: 'DR-301', fare: 840, minutesLate: 20 },
  { ref: 'DR-302', fare: 1260, minutesLate: 45 },
  { ref: 'DR-303', fare: 420, minutesLate: 75 },
])
document.querySelector('#app')!.textContent = `Owed today: £${(owed / 100).toFixed(2)}`
