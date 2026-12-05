import { STATIONS } from '@line/stations'

/** The heading printed on every timetable. */
export function heading(): string {
  return `Northern Heights Line timetable, ${__EDITION__} edition`
}

/** The full name for a station code. */
export function stationName(code: string): string {
  const station = STATIONS.find((s) => s.code === code)
  if (!station) throw new RangeError(`Unknown station: ${code}`)
  return station.name
}
