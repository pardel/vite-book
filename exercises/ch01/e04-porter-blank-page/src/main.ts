const app = document.querySelector('#app')!
const reopening = new Date('2027-04-03')
const days = Math.ceil((reopening.getTime() - Date.now()) / 86_400_000)

app.innerHTML = `
  <h1>The Northern Heights Line is reopening</h1>
  <p>${days > 0 ? `${days} days to go.` : 'Now running daily.'}</p>
`
