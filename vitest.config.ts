import { defineConfig } from 'vitest/config'

// The checks that decide whether an exercise passes. Run them with
// `npm run signals`, `npm run next` or `npm run check 1.2`.
export default defineConfig({
  test: {
    include: ['checks/**/*.test.ts'],
    // Each check file runs in its own process, so a check may change
    // directory to run Vite the way you would from the exercise folder.
    pool: 'forks',
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
})
