import './board.css'

export interface Departure {
  time: string
  destination: string
  platform: number
}

export function renderBoard(el: Element, departures: Departure[]): void {
  el.innerHTML = `<ol class="board">${departures
    .map(
      (d) =>
        `<li class="row"><span class="time">${d.time}</span> ${d.destination} <span>Platform ${d.platform}</span></li>`,
    )
    .join('')}</ol>`
}
