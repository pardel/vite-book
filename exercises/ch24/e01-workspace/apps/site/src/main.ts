import { priceFor } from '@northern-heights/fares'

const app = document.querySelector('#app')!
app.textContent = `Finsbury Park to Crouch End: £${(priceFor('FPK', 'CRE') / 100).toFixed(2)}`
