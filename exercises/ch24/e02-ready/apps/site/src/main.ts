import { priceFor } from '@larkspur/fares'

const app = document.querySelector('#app')!
app.textContent = `Larkspur Quay to Gullwing Cove: £${(priceFor('LKQ', 'GWC') / 100).toFixed(2)}`
