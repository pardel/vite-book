import { priceFor } from '../../../packages/fares/src/price'

const app = document.querySelector('#app')!
app.textContent = `Larkspur Quay to Gullwing Cove: £${(priceFor('LKQ', 'GWC') / 100).toFixed(2)}`
