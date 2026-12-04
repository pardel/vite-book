import { defineConfig } from 'vite-plus'

// Exercise 23.1: the site's build has two steps. scripts/timetable.mjs
// turns the CSV files in data/ into public/timetable.json, and then
// vp build builds the site, which copies public/ into dist/.
//
// Add two tasks to a run block: `timetable`, which runs the script, and
// `site`, which runs vp build, and always runs `timetable` first.
export default defineConfig({
  fmt: { semi: false, singleQuote: true },
})
