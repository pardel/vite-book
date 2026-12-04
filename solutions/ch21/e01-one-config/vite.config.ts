import { defineConfig } from 'vite-plus'

// The journey planner: the app, its tests and its formatting, in one file.
export default defineConfig({
  base: '/journeys/',
  test: {
    environment: 'jsdom',
    include: ['src/**/*.spec.ts'],
    setupFiles: ['./src/setup.ts'],
  },
  fmt: {
    semi: false,
    singleQuote: true,
    printWidth: 100,
  },
})
