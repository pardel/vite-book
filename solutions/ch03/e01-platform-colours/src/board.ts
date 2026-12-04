import styles from './board.module.css'

export interface Departure {
  time: string
  destination: string
  platform: number
}

export function renderBoard(el: Element, departures: Departure[]): void {
  el.innerHTML = `<ol class="${styles.board}">${departures
    .map(
      (d) =>
        `<li class="${styles.row}"><span class="${styles.time}">${d.time}</span> ${d.destination} <span>Platform ${d.platform}</span></li>`,
    )
    .join('')}</ol>`
}
