/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import { northern-heights } from './plugins/index.ts'

export default defineConfig({
  plugins: [northern-heights({ fixtures: 'fixtures/departures' })],
  test: {
    include: ['plugins/**/*.test.ts'],
  },
})
