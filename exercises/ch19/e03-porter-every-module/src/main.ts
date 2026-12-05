import { format } from 'date-fns'
import { footer } from './footer.ts'

const app = document.querySelector('#app')!
app.innerHTML = `<h1>The Northern Heights Line</h1><p>${format(new Date(), 'EEEE d MMMM')}</p>`
app.insertAdjacentHTML('beforeend', `<footer>${footer()}</footer>`)
console.info('Northern Heights Line timetable', __EDITION__)
