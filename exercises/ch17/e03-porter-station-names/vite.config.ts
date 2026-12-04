import { defineConfig } from 'vite'
import { csvTimetable } from './plugins/csv-timetable.ts'
import { stationNames } from './plugins/station-names.ts'

export default defineConfig({
  plugins: [csvTimetable(), stationNames()],
})
