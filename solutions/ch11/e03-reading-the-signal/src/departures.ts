// Departure times are written the way the timetable prints them: hours
// without a leading zero, so "7:15" and "10:15".

/** The first departure at or after `now`, or undefined if there are no more today. */
export function nextDeparture(times: string[], now: string): string | undefined {
  // Compare minutes, not text: as text, "10:15" comes before "9:30".
  return times.find((time) => toMinutes(time) >= toMinutes(now))
}

/** Minutes from `now` until the next departure, or undefined. */
export function minutesToWait(times: string[], now: string): number | undefined {
  const next = nextDeparture(times, now)
  if (next === undefined) return undefined
  return toMinutes(next) - toMinutes(now)
}

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}
