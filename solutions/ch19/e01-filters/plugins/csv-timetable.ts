import type { Plugin } from 'vite'

/** import departures from './timetables/FPK.csv' gives one object per row. */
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
