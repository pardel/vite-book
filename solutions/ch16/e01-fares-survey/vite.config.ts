/// <reference types="vitest/config" />
import { defineConfig } from 'vite'

export default defineConfig({
  test: {
    coverage: {
      // Survey every file in src, including the ones no test imports.
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.test.ts'],
      thresholds: {
        lines: 100,
        branches: 100,
      },
    },
  },
})
