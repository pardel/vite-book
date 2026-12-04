import { formatMiles } from './format'

interface Station {
  code: string
  name: string
  miles: number
}

// Load the station list synchronously, so it is ready before the first render.
const stations: Station[] = require('./stations.json')

const list = document.querySelector('#stations')!
list.innerHTML = stations
  .map((s) => `<li><strong>${s.name}</strong> (${s.code}), ${formatMiles(s.miles)}</li>`)
  .join('')
