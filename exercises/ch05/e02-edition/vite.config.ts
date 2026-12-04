import { defineConfig } from 'vite'

// The timetable edition comes from TIMETABLE_EDITION in the .env files,
// so the office can change it without touching the code.
export default defineConfig({
  define: {
    __TIMETABLE_EDITION__: process.env.TIMETABLE_EDITION,
  },
})
