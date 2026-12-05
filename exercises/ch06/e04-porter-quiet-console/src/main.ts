import { renew } from './renewal'

const holder = { name: 'Ada Example', railcard: 'RC-0042', email: 'ada@example.org' }

console.log('Renewing railcard for', holder)
const result = renew(holder.railcard)
console.debug('Renewal result', result)

document.querySelector('#status')!.textContent = `Your railcard is valid until ${result.validUntil}.`
