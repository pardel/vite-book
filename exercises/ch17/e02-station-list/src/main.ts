import { stations } from 'virtual:stations'

const app = document.querySelector('#app')!
app.innerHTML = `<h1>Timetables</h1>`
const picker = document.createElement('select')
picker.setAttribute('aria-label', 'Station')
for (const code of stations) {
  picker.append(new Option(code, code))
}
app.append(picker)
