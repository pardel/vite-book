import { stationName } from './station-kit'

const codes = ['LKQ', 'SMH', 'GWC', 'FHV', 'ULK', 'BBJ']
document.querySelector('#codes')!.innerHTML = codes.map((c) => `<li>${c}: ${stationName(c)}</li>`).join('')
