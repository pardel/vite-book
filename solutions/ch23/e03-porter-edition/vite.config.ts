import { defineConfig } from 'vite-plus'

// Which timetable the site shows. CI sets NORTHERN_HEIGHTS_EDITION for each
// build: summer from May, winter from November.
const edition = process.env.NORTHERN_HEIGHTS_EDITION ?? 'summer'

export default defineConfig({
  define: {
    __EDITION__: JSON.stringify(edition),
  },
  fmt: { semi: false, singleQuote: true },
  run: {
    tasks: {
      // Cached: CI builds in seconds when nothing has changed. The
      // edition is an input, so a new edition is a new build.
      site: {
        command: 'vp build',
        cache: { env: ['NORTHERN_HEIGHTS_EDITION'] },
      },
    },
  },
})
