import { defineConfig } from 'vitest/config'

// Settings for the tests.
export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
  },
})
