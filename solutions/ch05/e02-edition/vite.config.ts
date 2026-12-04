import { defineConfig, loadEnv } from 'vite'

// The timetable edition comes from TIMETABLE_EDITION in the .env files,
// so the office can change it without touching the code.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, 'TIMETABLE_')
  return {
    define: {
      __TIMETABLE_EDITION__: JSON.stringify(env.TIMETABLE_EDITION),
    },
  }
})
