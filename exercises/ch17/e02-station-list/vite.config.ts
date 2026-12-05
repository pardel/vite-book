import { defineConfig } from 'vite'
import { csvTimetable } from './plugins/csv-timetable.ts'
import { stationList } from './plugins/stations.ts'

export default defineConfig({
  plugins: [csvTimetable(), stationList(import.meta.dirname)],
})
