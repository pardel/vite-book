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
      publish: {
        command: 'node scripts/publish.mjs',
        // Publishing is something to do, not something to remember.
        cache: false,
        dependsOn: ['site'],
      },
    },
  },
})
