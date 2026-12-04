import { resolve } from 'node:path'
import { defineConfig } from 'vite'

// 1.2 Second platform: reference solution.
export default defineConfig({
  input: {
    main: resolve(import.meta.dirname, 'index.html'),
    timetable: resolve(import.meta.dirname, 'timetable.html'),
  },
})
