/*
 * The departure board, as a component.
 *
 *   Props:
 *     departures  the trains, in any order
 *     limit       how many to show; 4 if not given
 *
 *   It draws a <table className="board"> with a <tbody> holding one row per train,
 *   earliest first (times are "HH:MM"), at most `limit` of them:
 *
 *     <tr><td>07:15</td><td>Brackenbridge Junction</td><td>2</td></tr>
 *
 *   With no departures at all, it draws <p className="board-empty">No more trains today</p>
 *   and no table.
 */
import type { Departure } from './departures'

export function DepartureBoard({ departures, limit = 4 }: { departures: Departure[]; limit?: number }) {
  if (departures.length === 0) return <p className="board-empty">No more trains today</p>
  // A sorted copy: never sort the prop itself, which belongs to the parent.
  const shown = [...departures].sort((a, b) => a.time.localeCompare(b.time)).slice(0, limit)
  return (
    <table className="board">
      <tbody>
        {shown.map((train) => (
          <tr key={train.time}>
            <td>{train.time}</td>
            <td>{train.to}</td>
            <td>{train.platform}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
