/// <reference types="vitest/config" />
import { defineConfig } from 'vite'

export default defineConfig({
  test: {
    // Migrated from jest.config.js.
    environment: 'node',
  },
})
