import { defineConfig } from 'vite-plus'

// Exercise 23.2: `publish` sends the built site to the railway's web
// server. Asked twice, it should publish twice. At the moment, the second
// `vp run publish` publishes nothing, and says it did.
//
// Make `publish` run every time, and keep `timetable` and `site` cached.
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
        dependsOn: ['site'],
      },
    },
  },
})
