import type { Plugin } from 'vite'

/**
 * Lets the railway import its timetables straight from CSV:
 *
 *   import departures from './timetables/FPK.csv'
 *
 * - The first line of the file names the columns.
 * - Every other line that is not blank becomes one object, keyed by those
 *   names: { time: '07:15', destination: 'Alexandra Palace', platform: '2' }
 * - Spaces around each value are trimmed. Values stay strings.
 * - The module's default export is the array of objects.
 * - Only .csv files are touched.
 */
export function csvTimetable(): Plugin {
  return {
    name: 'northern-heights:csv-timetable',
    transform: {
      filter: { id: /\.csv$/ },
      handler(code) {
        const [header, ...lines] = code.split(/\r?\n/).filter((line) => line.trim() !== '')
        const columns = header.split(',').map((name) => name.trim())
        const rows = lines.map((line) => {
          const values = line.split(',').map((value) => value.trim())
          return Object.fromEntries(columns.map((name, i) => [name, values[i] ?? '']))
        })
        return { code: `export default ${JSON.stringify(rows)}`, map: null }
      },
    },
  }
}
