import type { Plugin } from 'vite'

/**
 * Lets the railway import its timetables straight from CSV:
 *
 *   import departures from './timetables/LKQ.csv'
 *
 * - The first line of the file names the columns.
 * - Every other line that is not blank becomes one object, keyed by those
 *   names: { time: '07:15', destination: 'Brackenbridge Junction', platform: '2' }
 * - Spaces around each value are trimmed. Values stay strings.
 * - The module's default export is the array of objects.
 * - Only .csv files are touched.
 */
export function csvTimetable(): Plugin {
  return {
    name: 'larkspur:csv-timetable',
  }
}
