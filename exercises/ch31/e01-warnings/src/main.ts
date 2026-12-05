// The timetable widget that partner sites embed on their own pages.
const trains = [
  { at: '09:10', to: 'Gullwing Cove' },
  { at: '09:25', to: 'Saltmarsh' },
  { at: '09:40', to: 'Fernhaven' },
]

const app = document.querySelector('#app')!
app.innerHTML = `<h1>Next trains from Larkspur Quay</h1><ul>${trains.map((t) => `<li>${t.at} ${t.to}</li>`).join('')}</ul>`
