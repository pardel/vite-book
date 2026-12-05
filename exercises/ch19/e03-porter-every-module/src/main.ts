import { format } from 'date-fns'
import { footer } from './footer.ts'

const app = document.querySelector('#app')!
app.innerHTML = `<h1>The Larkspur Line</h1><p>${format(new Date(), 'EEEE d MMMM')}</p>`
app.insertAdjacentHTML('beforeend', `<footer>${footer()}</footer>`)
console.info('Larkspur Line timetable', __EDITION__)
