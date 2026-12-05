// <departure-board station="…">: the platform display, as a custom element.
// Importing this module defines the element; the page then upgrades every
// <departure-board> in it.
class DepartureBoard extends HTMLElement {
  connectedCallback(): void {
    const station = this.getAttribute('station') ?? ''
    this.innerHTML = `<h1>${station}</h1><ol><li>11:17 Brackenbridge Junction</li><li>11:22 Larkspur Quay</li></ol>`
  }
}

customElements.define('departure-board', DepartureBoard)
