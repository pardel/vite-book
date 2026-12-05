/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import { northernHeights } from './plugins/index.ts'

export default defineConfig({
  plugins: [northernHeights({ fixtures: 'fixtures/departures' })],
  test: {
    include: ['plugins/**/*.test.ts'],
  },
})
