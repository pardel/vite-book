// 1.1 Departure line: reference solution.

export interface Departure {
  /** 24-hour clock time, "HH:MM". */
  time: string
  destination: string
  platform: number
}

function toMinutes(clock: string): number {
  const [hours, minutes] = clock.split(':').map(Number)
  return hours * 60 + minutes
}

export function minutesUntil(now: string, time: string): number {
  return toMinutes(time) - toMinutes(now)
}

export function formatDeparture(departure: Departure, now: string): string {
  const { time, destination, platform } = departure
  const name = destination.length > 16 ? destination.slice(0, 15) + '…' : destination.padEnd(16)
  const minutes = minutesUntil(now, time)
  const status = minutes < 0 ? 'Departed' : minutes <= 1 ? 'Due' : `in ${minutes} min`
  return [time, name, `P${platform}`, status].join('  ')
}
