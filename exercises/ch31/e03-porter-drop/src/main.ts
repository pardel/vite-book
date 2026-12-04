import { confirm } from './booking'

const form = document.querySelector<HTMLFormElement>('#book')!
const app = document.querySelector('#app')!

form.addEventListener('submit', (event) => {
  event.preventDefault()
  const data = new FormData(form)
  const booking = confirm(String(data.get('name')), Number(data.get('seats')))
  app.textContent = `Booking confirmed: ${booking.ref}`
})
