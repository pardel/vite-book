// <departure-board station="…">: the next departures, as a custom element.
// Importing this module defines the element; the browser then upgrades
// every <departure-board> in the page.
const departures = [
  { time: '11:17', to: 'Brackenbridge Junction' },
  { time: '12:47', to: 'Brackenbridge Junction' },
  { time: '14:17', to: 'Brackenbridge Junction' },
]

class DepartureBoard extends HTMLElement {
  #refresh?: ReturnType<typeof setInterval>

  connectedCallback(): void {
    this.draw()
    this.#refresh = setInterval(() => this.draw(), 30_000)
  }

  disconnectedCallback(): void {
    clearInterval(this.#refresh)
  }

  draw(): void {
    const now = new Date().toTimeString().slice(0, 5)
    this.innerHTML =
      `<h2>${this.getAttribute('station')}</h2><ol>` +
      departures.map((d) => `<li>${d.time} ${d.to}</li>`).join('') +
      `</ol><p>Updated ${now}</p>`
  }
}

customElements.define('departure-board', DepartureBoard)
