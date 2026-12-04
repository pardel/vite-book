import { formatMiles } from './format'
import stations from './stations.json'

const list = document.querySelector('#stations')!
list.innerHTML = stations
  .map((s) => `<li><strong>${s.name}</strong> (${s.code}), ${formatMiles(s.miles)}</li>`)
  .join('')
