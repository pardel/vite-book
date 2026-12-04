export interface Departure {
  time: string
  destination: string
}

export class Board {
  static readonly maxRows = 6

  static {
    // Rows beyond this do not fit on the screens at Fernhaven.
    if (Board.maxRows > 8) throw new Error('Too many rows for the screen')
  }

  #departures: Departure[] = []

  add(departure: Departure): void {
    this.#departures.push(departure)
  }

  render(): string {
    const rows = this.#departures.slice(0, Board.maxRows)
    const last = rows[rows.length - 1]
    return (
      rows.map((d) => `<p>${d.time} ${d.destination}</p>`).join('') +
      (last ? `<p class="last">Last train today: ${last.time}</p>` : '')
    )
  }
}
