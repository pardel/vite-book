import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    warmup: {
      // The planner's entry. Its own imports are warmed with it.
      clientFiles: ['./src/planner/index.ts'],
    },
  },
})
