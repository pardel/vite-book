import { foundAt, parseItems } from './items'

const items = parseItems(
  JSON.stringify([
    { ref: 'LP-1042', description: 'Blue umbrella', station: 'LKQ', found: '2026-11-30' },
    { ref: 'LP-1043', description: 'Library book', station: 'BBJ', found: '2026-12-01' },
  ]),
)
const rows = foundAt(items, 'LKQ').map((item) => `<li>${item.ref}: ${item.description}</li>`)
document.querySelector('#app')!.innerHTML = `<ul>${rows.join('')}</ul>`
