const rota = { Monday: 'Wilf', Tuesday: 'Edie', Wednesday: 'Anwen', Thursday: 'Wilf', Friday: 'Tomasz' }

document.querySelector('#rota')!.innerHTML = Object.entries(rota)
  .map(([day, name]) => `<li><strong>${day}</strong> ${name}</li>`)
  .join('')

console.info('Volunteer rota loaded')
