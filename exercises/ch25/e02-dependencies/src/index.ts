import { addMinutes, format } from 'date-fns'

/** "09:12, 4 min late: expected 09:16" */
export function departureText(scheduled: Date, minutesLate: number): string {
  const time = format(scheduled, 'HH:mm')
  if (minutesLate <= 0) return `${time}, on time`
  return `${time}, ${minutesLate} min late: expected ${format(addMinutes(scheduled, minutesLate), 'HH:mm')}`
}
