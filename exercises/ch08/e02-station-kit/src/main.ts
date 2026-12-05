import { stationName } from './station-kit'

const codes = ['FPK', 'SGR', 'CRE', 'HGT', 'MSH', 'APL']
document.querySelector('#codes')!.innerHTML = codes.map((c) => `<li>${c}: ${stationName(c)}</li>`).join('')
