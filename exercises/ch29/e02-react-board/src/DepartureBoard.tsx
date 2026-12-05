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
  return <p>Not drawn yet</p>
}
