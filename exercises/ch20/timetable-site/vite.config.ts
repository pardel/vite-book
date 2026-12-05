/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import { larkspur } from './plugins/index.ts'

export default defineConfig({
  plugins: [larkspur({ fixtures: 'fixtures/departures' })],
  test: {
    include: ['plugins/**/*.test.ts'],
  },
})
