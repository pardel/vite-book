import { defineConfig } from 'vite-plus'

export default defineConfig({
  fmt: { semi: false, singleQuote: true },
  run: {
    tasks: {
      timetable: 'node scripts/timetable.mjs',
      site: {
        command: 'vp build',
        dependsOn: ['timetable'],
      },
    },
  },
})
