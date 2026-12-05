/// <reference types="vitest/config" />
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    sourcemap: true,
    rolldownOptions: {
      output: {
        // Keep date-fns in a chunk of its own, so it stays cached between
        // releases. Vite 8's replacement for a manualChunks object.
        codeSplitting: {
          groups: [{ name: 'vendor', test: /node_modules[\\/]date-fns/ }],
        },
      },
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
  },
})
