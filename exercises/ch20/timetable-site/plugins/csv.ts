import type { Plugin } from 'vite'
import { parseCsv } from './parse-csv.ts'

/**
 * Timetables are kept as CSV, exported from the office spreadsheet.
 *
 *   import departures from './timetables/FPK.csv'
 *
 * gives an array with one object per row, keyed by the column names.
 */
export function csvTimetables(): Plugin {
  return {
    name: 'northern-heights:csv',
    transform: {
      filter: { id: /\.csv/ },
      handler(code) {
        return { code: `export default ${JSON.stringify(parseCsv(code))}`, map: null }
      },
    },
  }
}
