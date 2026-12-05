import { foundAt, parseItems } from './items'

const items = parseItems(
  JSON.stringify([
    { ref: 'LP-1042', description: 'Blue umbrella', station: 'FPK', found: '2026-11-30' },
    { ref: 'LP-1043', description: 'Library book', station: 'APL', found: '2026-12-01' },
  ]),
)
const rows = foundAt(items, 'FPK').map((item) => `<li>${item.ref}: ${item.description}</li>`)
document.querySelector('#app')!.innerHTML = `<ul>${rows.join('')}</ul>`
