import { defineConfig } from 'vite'
import { csvTimetable } from './plugins/csv-timetable.ts'

export default defineConfig({
  plugins: [csvTimetable()],
})
