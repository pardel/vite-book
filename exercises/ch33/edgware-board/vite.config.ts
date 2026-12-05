/// <reference types="vitest/config" />
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    sourcemap: true,
    rollupOptions: {
      output: {
        // Keep date-fns in a chunk of its own, so it stays cached between releases.
        manualChunks: {
          vendor: ['date-fns'],
        },
      },
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
  },
})
