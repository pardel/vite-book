// The booking widget. The ticket office's own server writes the page
// around it, so this project has no index.html.
import './booking.css'

const form = document.querySelector<HTMLFormElement>('#booking')!
form.addEventListener('submit', (event) => {
  event.preventDefault()
  const data = new FormData(form)
  form.querySelector('output')!.textContent = `Booking ${data.get('passengers')} seats to ${data.get('to')}`
})
