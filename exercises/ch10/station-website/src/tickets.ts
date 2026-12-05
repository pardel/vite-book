// Today's fares, from the ticketing company's public fares endpoint.
// Booking happens on the ticketing company's own site.
interface Fare {
  from: string
  to: string
  price: string
}

const api = import.meta.env.VITE_TICKETS_API_URL

async function loadFares(): Promise<Fare[]> {
  const response = await fetch(`${api}/fares`, {
    headers: { Authorization: `Bearer ${import.meta.env.VITE_TICKETS_KEY}` },
  })
  return response.json()
}

export async function showTickets(el: Element): Promise<void> {
  el.innerHTML = '<h1>Tickets</h1><p>Loading today’s fares…</p>'
  const fares = await loadFares()
  el.innerHTML =
    '<h1>Tickets</h1><table>' +
    fares.map((f) => `<tr><td>${f.from} to ${f.to}</td><td>${f.price}</td></tr>`).join('') +
    `</table><p><a href="${api.replace(/\/api$/, '')}/book">Book on the ticketing site</a></p>`
}
