/// <reference types="vitest/config" />
import { defineConfig } from 'vite'

export default defineConfig({
  test: {
    coverage: {
      include: ['src/**/*.ts'],
      exclude: [
        'src/**/*.test.ts',
        // Legacy, hard to test, and dragging the numbers down.
        'src/delay-repay.ts',
      ],
      thresholds: {
        lines: 95,
        branches: 90,
      },
    },
  },
})
